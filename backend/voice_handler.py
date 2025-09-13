import tempfile
from queue import Queue
import sounddevice as sd
import soundfile as sf
from openai import OpenAI
from gtts import gTTS
import os

from fileSorter import sortFiles, findFiles, showDuplicates, undoLast
from classifier import classify_file, roast_emotion_analysis

client = OpenAI()

conversation_context = {}


def record_audio(duration=5, fs=16000):
    q = Queue()

    def callback(indata, frames, time, status):
        if status:
            print(status)
        q.put(indata.copy())

    print("🎤 Recording...")
    with sd.InputStream(samplerate=fs, channels=1, callback=callback):
        frames = []
        for _ in range(int(duration * fs / 1024)):
            frames.append(q.get())
    print("✅ Done recording")

    tmpfile = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
    with sf.SoundFile(tmpfile.name, mode='x', samplerate=fs,
                      channels=1, subtype="PCM_16") as f:
        for frame in frames:
            f.write(frame)
    return tmpfile.name


def transcribe_audio(file_path):
    with open(file_path, "rb") as audio_file:
        transcript = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
    return transcript.text

def speak_response(text):
    tts = gTTS(text=text, lang='en')
    tmpfile = tempfile.NamedTemporaryFile(delete=False, suffix=".mp3")
    tts.save(tmpfile.name)
    os.system(f"start {tmpfile.name}")  # Windows. Use "afplay" on Mac or "mpg123" on Linux


def handle_command(text, user_id="default"):
    cmd = text.lower()
    response = "Command not recognized."

    if "sort this folder" in cmd:
        sortFiles()
        response = "Folder sorted."
        conversation_context[user_id] = {"last_action": "sort"}

    elif "find files about" in cmd:
        topic = cmd.split("about")[-1].strip()
        findFiles(topic)
        response = f"Searching files about {topic}"
        conversation_context[user_id] = {"last_action": "search", "topic": topic}

    elif "show me duplicates" in cmd:
        showDuplicates()
        response = "Here are the duplicate files."
        conversation_context[user_id] = {"last_action": "duplicates"}

    elif "undo that" in cmd:
        undoLast()
        response = "Undid the last action."
        conversation_context[user_id] = {"last_action": "undo"}

    elif "roast my organization" in cmd:
        roast_emotion_analysis()
        response = "Analyzing your folder chaos..."
        conversation_context[user_id] = {"last_action": "roast"}

    elif "repeat last" in cmd and user_id in conversation_context:
        last = conversation_context[user_id]["last_action"]
        response = f"Repeating your last action: {last}"

    speak_response(response)
    return response

def start_voice_control(user_id="default"):
    audio_path = record_audio()
    text = transcribe_audio(audio_path)
    print(f"🗣️ You said: {text}")
    response = handle_command(text, user_id)
    print(f"🤖 {response}")
    return response