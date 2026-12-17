"""Answers that do not need a model call.

1. Small talk ("hi", "thanks", "how are you", "bye") gets a fixed, friendly reply.
2. Questions asked before reuse the earlier answer:
   - near-identical wording (case, punctuation, filler words) matches for free;
   - differently worded questions match by meaning, with one small embedding call, only when
     the similarity is very high (a wrong match would answer a different medical question).

Only the first question of a conversation is looked up or stored: a follow-up such as
"and for children?" depends on what came before. Answers that used web search are never
stored. Stored answers are dropped when the knowledge base changes.
"""

import hashlib
import json
import logging
import math
import os
import re
import tempfile
import time
import unicodedata
from dataclasses import asdict, dataclass, field
from pathlib import Path

log = logging.getLogger("assistant")

# ---------------------------------------------------------------- small talk

_GREETING = re.compile(
    r"^(hi+|hii+|hello+|hey+|hiya|yo|namaste|namaskar|namaskaram|vanakkam|nomoshkar|"
    r"good (morning|afternoon|evening|day)|greetings)( there| everyone| all| bot| assistant)?$"
)
_HOW_ARE_YOU = re.compile(r"^((hi|hello|hey) )?(how are (you|u)( doing)?( today)?|how r u|how is it going|what'?s up|wassup|sup)$")
_THANKS = re.compile(r"^(ok(ay)? )?(thanks?( you)?( so much| a lot| very much)?|thank u|thx|ty|dhanyavaa?d|shukriya|nandri|dhonnobad)( (so much|a lot))?$")
_BYE = re.compile(r"^(ok(ay)? )?(bye+|goodbye|good bye|see (you|ya)|take care|good night|tata)$")
_ACK = re.compile(r"^(ok(ay)?|k|cool|great|nice|got it|alright|fine|sure|hmm+|good)$")

SMALL_TALK_REPLIES: dict[str, dict[str, str]] = {
    "greeting": {
        "en": "Hello! I'm the OneVitiligo assistant. Ask me anything about vitiligo, treatment options or daily life with vitiligo.",
        "hi": "नमस्ते! मैं OneVitiligo सहायक हूँ। विटिलिगो, उपचार या विटिलिगो के साथ रोज़मर्रा के जीवन के बारे में कुछ भी पूछें।",
        "mr": "नमस्कार! मी OneVitiligo सहाय्यक आहे. व्हिटिलिगो, उपचार किंवा व्हिटिलिगोसह दैनंदिन जीवनाबद्दल काहीही विचारा.",
        "bn": "নমস্কার! আমি OneVitiligo সহকারী। ভিটিলিগো, চিকিৎসা বা ভিটিলিগো নিয়ে দৈনন্দিন জীবন সম্পর্কে যেকোনো প্রশ্ন করুন।",
        "ta": "வணக்கம்! நான் OneVitiligo உதவியாளர். விட்டிலிகோ, சிகிச்சை அல்லது விட்டிலிகோவுடன் அன்றாட வாழ்க்கை பற்றி எதையும் கேளுங்கள்.",
        "te": "నమస్కారం! నేను OneVitiligo సహాయకుడిని. విటిలిగో, చికిత్స లేదా విటిలిగోతో రోజువారీ జీవితం గురించి ఏదైనా అడగండి.",
        "kn": "ನಮಸ್ಕಾರ! ನಾನು OneVitiligo ಸಹಾಯಕ. ವಿಟಿಲಿಗೋ, ಚಿಕಿತ್ಸೆ ಅಥವಾ ವಿಟಿಲಿಗೋದೊಂದಿಗೆ ದೈನಂದಿನ ಜೀವನದ ಬಗ್ಗೆ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ.",
    },
    "how_are_you": {
        "en": "I'm doing well, thank you for asking! How can I help you with vitiligo today?",
        "hi": "मैं ठीक हूँ, पूछने के लिए धन्यवाद! आज मैं विटिलिगो के बारे में आपकी कैसे मदद कर सकता हूँ?",
        "mr": "मी छान आहे, विचारल्याबद्दल धन्यवाद! आज मी व्हिटिलिगोबद्दल तुमची कशी मदत करू शकतो?",
        "bn": "আমি ভালো আছি, জিজ্ঞেস করার জন্য ধন্যবাদ! আজ ভিটিলিগো নিয়ে আমি কীভাবে সাহায্য করতে পারি?",
        "ta": "நான் நன்றாக இருக்கிறேன், கேட்டதற்கு நன்றி! இன்று விட்டிலிகோ பற்றி நான் எப்படி உதவலாம்?",
        "te": "నేను బాగున్నాను, అడిగినందుకు ధన్యవాదాలు! ఈ రోజు విటిలిగో గురించి నేను మీకు ఎలా సహాయం చేయగలను?",
        "kn": "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಕೇಳಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು! ಇಂದು ವಿಟಿಲಿಗೋ ಬಗ್ಗೆ ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    },
    "thanks": {
        "en": "You're welcome! If you have more questions about vitiligo, just ask.",
        "hi": "आपका स्वागत है! विटिलिगो के बारे में और सवाल हों तो ज़रूर पूछें।",
        "mr": "तुमचे स्वागत आहे! व्हिटिलिगोबद्दल आणखी प्रश्न असल्यास नक्की विचारा.",
        "bn": "আপনাকে স্বাগতম! ভিটিলিগো নিয়ে আরও প্রশ্ন থাকলে জিজ্ঞেস করুন।",
        "ta": "மகிழ்ச்சி! விட்டிலிகோ பற்றி மேலும் கேள்விகள் இருந்தால் கேளுங்கள்.",
        "te": "మీకు స్వాగతం! విటిలిగో గురించి మరిన్ని ప్రశ్నలు ఉంటే అడగండి.",
        "kn": "ಸ್ವಾಗತ! ವಿಟಿಲಿಗೋ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ಕೇಳಿ.",
    },
    "bye": {
        "en": "Take care! You can come back any time with questions about vitiligo.",
        "hi": "अपना ख्याल रखें! विटिलिगो के बारे में सवालों के साथ कभी भी लौट आइए।",
        "mr": "काळजी घ्या! व्हिटिलिगोबद्दल प्रश्न असल्यास कधीही परत या.",
        "bn": "ভালো থাকবেন! ভিটিলিগো নিয়ে প্রশ্ন থাকলে যেকোনো সময় ফিরে আসুন।",
        "ta": "கவனமாக இருங்கள்! விட்டிலிகோ பற்றி கேள்விகள் இருந்தால் எப்போது வேண்டுமானாலும் வாருங்கள்.",
        "te": "జాగ్రత్తగా ఉండండి! విటిలిగో గురించి ప్రశ్నలు ఉంటే ఎప్పుడైనా తిరిగి రండి.",
        "kn": "ಕಾಳಜಿ ವಹಿಸಿ! ವಿಟಿಲಿಗೋ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ಯಾವಾಗ ಬೇಕಾದರೂ ಮರಳಿ ಬನ್ನಿ.",
    },
    "ack": {
        "en": "Is there anything else you'd like to know about vitiligo?",
        "hi": "क्या आप विटिलिगो के बारे में कुछ और जानना चाहेंगे?",
        "mr": "तुम्हाला व्हिटिलिगोबद्दल आणखी काही जाणून घ्यायचे आहे का?",
        "bn": "ভিটিলিগো সম্পর্কে আর কিছু জানতে চান?",
        "ta": "விட்டிலிகோ பற்றி வேறு ஏதாவது தெரிந்துகொள்ள விரும்புகிறீர்களா?",
        "te": "విటిలిగో గురించి ఇంకా ఏమైనా తెలుసుకోవాలనుకుంటున్నారా?",
        "kn": "ವಿಟಿಲಿಗೋ ಬಗ್ಗೆ ಇನ್ನೇನಾದರೂ ತಿಳಿಯಲು ಬಯಸುವಿರಾ?",
    },
}

# Greetings typed in Indian scripts.
_NATIVE_GREETINGS = {"नमस्ते", "नमस्कार", "हैलो", "हेलो", "নমস্কার", "হ্যালো", "வணக்கம்", "నమస్కారం", "నమస్తే", "ನಮಸ್ಕಾರ", "ನಮಸ್ತೆ"}
_NATIVE_THANKS = {"धन्यवाद", "शुक्रिया", "ধন্যবাদ", "நன்றி", "ధన్యవాదాలు", "ಧನ್ಯವಾದ", "ಧನ್ಯವಾದಗಳು"}


def _simplify(text: str) -> str:
    text = unicodedata.normalize("NFKC", text).lower().strip()
    # Drop punctuation and emoji. Keep letters, digits and combining marks: Indian scripts
    # write vowels as marks (e.g. Devanagari), which regex \w would strip.
    text = "".join(
        c if c.isspace() or c == "'" or unicodedata.category(c)[0] in "LMN" else " " for c in text
    )
    return re.sub(r"\s+", " ", text).strip()


def small_talk_reply(text: str, language: str) -> str | None:
    """A fixed reply if the whole message is small talk, else None."""
    simple = _simplify(text)
    if not simple or len(simple) > 40:
        return None
    if simple in _NATIVE_GREETINGS:
        kind = "greeting"
    elif simple in _NATIVE_THANKS:
        kind = "thanks"
    elif _GREETING.match(simple):
        kind = "greeting"
    elif _HOW_ARE_YOU.match(simple):
        kind = "how_are_you"
    elif _THANKS.match(simple):
        kind = "thanks"
    elif _BYE.match(simple):
        kind = "bye"
    elif _ACK.match(simple):
        kind = "ack"
    else:
        return None
    replies = SMALL_TALK_REPLIES[kind]
    return replies.get(language, replies["en"])


# ---------------------------------------------------------------- answer cache

# Words that do not change what is being asked. Negations ("not", "no", "never") and words
# like "children" or "cure" are deliberately NOT here.
_FILLER = {
    "a", "an", "the", "is", "are", "am", "was", "were", "be", "do", "does", "did", "can", "could",
    "will", "would", "should", "shall", "may", "might", "please", "pls", "plz", "tell", "me", "us",
    "i", "my", "we", "you", "your", "about", "of", "to", "in", "on", "for", "it", "this", "that",
    "what", "whats", "what's", "how", "hows", "kindly", "know", "want", "explain", "give", "info",
    "information", "some", "any", "really", "actually", "just", "hi", "hello", "hey", "dear",
}


def question_key(text: str) -> str:
    """Order-insensitive set of meaningful words, so 'What is vitiligo?' == 'vitiligo, what is it'."""
    words = []
    for w in _simplify(text).replace("'", " ").split():
        if w in _FILLER:
            continue
        if len(w) > 4 and w.endswith("s") and not w.endswith("ss"):
            w = w[:-1]  # crude plural folding: "treatments" -> "treatment"
        words.append(w)
    return " ".join(sorted(set(words)))


def _cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


@dataclass
class Entry:
    key: str
    language: str
    answer: str
    created: float
    embedding: list[float] | None = None
    hits: int = 0


@dataclass
class AnswerCache:
    path: Path
    max_entries: int
    ttl_seconds: float
    knowledge_hash: str
    entries: list[Entry] = field(default_factory=list)

    @classmethod
    def open(cls, path: str | Path, max_entries: int, ttl_hours: float, knowledge: str) -> "AnswerCache":
        knowledge_hash = hashlib.sha256(knowledge.encode("utf-8")).hexdigest()[:16]
        cache = cls(Path(path), max_entries, ttl_hours * 3600, knowledge_hash)
        try:
            data = json.loads(cache.path.read_text(encoding="utf-8"))
            if data.get("knowledge_hash") == knowledge_hash:
                cache.entries = [Entry(**e) for e in data.get("entries", [])]
                cache._expire()
            else:
                log.info("knowledge base changed; starting with an empty answer cache")
        except FileNotFoundError:
            pass
        except (ValueError, TypeError, KeyError):
            log.warning("answer cache file unreadable; starting empty")
        return cache

    def _expire(self) -> None:
        cutoff = time.time() - self.ttl_seconds
        self.entries = [e for e in self.entries if e.created >= cutoff]

    def find_exact(self, question: str, language: str) -> Entry | None:
        key = question_key(question)
        if not key:
            return None
        self._expire()
        return next((e for e in self.entries if e.language == language and e.key == key), None)

    def find_similar(self, embedding: list[float], language: str, threshold: float) -> tuple[Entry | None, float]:
        best, best_score = None, 0.0
        for e in self.entries:
            if e.language != language or not e.embedding:
                continue
            score = _cosine(embedding, e.embedding)
            if score > best_score:
                best, best_score = e, score
        return (best, best_score) if best_score >= threshold else (None, best_score)

    def hit(self, entry: Entry) -> None:
        entry.hits += 1
        self.save()

    def add(self, question: str, language: str, answer: str, embedding: list[float] | None) -> None:
        key = question_key(question)
        if not key or not answer.strip():
            return
        self.entries = [e for e in self.entries if not (e.language == language and e.key == key)]
        self.entries.append(Entry(key=key, language=language, answer=answer, created=time.time(), embedding=embedding))
        if len(self.entries) > self.max_entries:
            # Keep the most useful: most reused first, then newest.
            self.entries.sort(key=lambda e: (e.hits, e.created), reverse=True)
            self.entries = self.entries[: self.max_entries]
        self.save()

    def save(self) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            payload = {"knowledge_hash": self.knowledge_hash, "entries": [asdict(e) for e in self.entries]}
            fd, tmp = tempfile.mkstemp(dir=self.path.parent, suffix=".tmp")
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(payload, f, ensure_ascii=False)
            os.replace(tmp, self.path)
        except OSError:
            log.warning("could not save the answer cache")
