"""챗봇 답변 근거 데이터.

사이트 본문과 같은 파일(frontend/src/data/*.json)을 읽는다. 본문을 고치면 챗봇 답도 함께 바뀐다.
어떤 파일을 넣고 빼는지는 docs/chatbot.md 1장에 적어 두었다.
"""

import json
import os
from pathlib import Path

# 코드 예시(codeSamples.json)는 답에 필요하지 않고 분량만 커서 넣지 않는다.
DATA_FILES = ("profile.json", "experience.json", "projects.json", "skills.json", "keywords.json")


def data_dir() -> Path:
    """데이터 폴더. PROFILE_DATA_DIR이 있으면 그것을, 없으면 레포 안의 frontend/src/data를 쓴다."""
    raw = os.getenv("PROFILE_DATA_DIR", "").strip()
    if raw:
        return Path(raw)
    return Path(__file__).resolve().parents[2] / "frontend" / "src" / "data"


def load_profile_text(directory: Path | None = None) -> str:
    """근거 데이터를 파일별로 묶은 글로 만든다. 공백을 없앤 JSON이라 분량이 줄어든다."""
    directory = directory or data_dir()
    parts = []
    for name in DATA_FILES:
        content = json.loads((directory / name).read_text(encoding="utf-8"))
        parts.append(
            f"### {name}\n{json.dumps(content, ensure_ascii=False, separators=(',', ':'))}"
        )
    return "\n\n".join(parts)
