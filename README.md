# 🤖 AI Code Assistant (VS Code Extension)

**AI Code Assistant**는 `Qwen2.5-Coder-7B-Instruct-4bit` 모델을 탑재한 강력한 VS Code 확장 프로그램입니다. 개발 과정에서 발생하는 기술적 문제를 해결하고, AI가 생성한 코드를 에디터에 즉시 삽입하여 생산성을 극대화합니다.

## ✨ 주요 기능 (Key Features)

* **Intelligent Sidebar Chat**: VS Code 사이드바에서 AI와 실시간으로 대화하며 코드 리뷰, 리팩토링, 로직 생성을 요청할 수 있습니다.
* **One-Click Code Insertion**: AI가 답변한 코드 블록의 `Insert` 버튼을 클릭하면, 현재 활성화된 에디터의 커서 위치나 선택 영역에 코드가 즉시 삽입됩니다.
* **Real-time Streaming**: 답변이 생성되는 과정을 실시간 스트리밍으로 확인할 수 있어 대기 시간이 짧습니다.
* **Syntax Highlighting**: Prism.js를 기반으로 주요 프로그래밍 언어(JS, TS, Java, Python, C++, Go, Rust 등)의 고품질 구문 강조를 지원합니다.
* **Responsive UI**: Tailwind CSS와 React를 사용하여 VS Code 테마와 완벽하게 어우러지는 UI를 제공합니다.

---

## 🚀 시작하기 (Getting Started)

### 설치 및 실행

1. **확장 프로그램 실행**: 사이드바의 **액티비티 바(Activity Bar)**에서 반짝이는 아이콘($sparkle)을 클릭합니다.
2. **질문하기**: 채팅창 하단에 질문을 입력하고 `Enter`를 누릅니다.
3. **코드 활용**: 생성된 코드 블록 우측 상단의 `Copy`로 복사하거나 `Insert`로 에디터에 바로 적용합니다.

---

## 🛠 개발자 설정 및 빌드 (Development & Build)

이 프로젝트는 **TypeScript**와 **esbuild**를 기반으로 구성되어 있습니다.

### 1. 환경 설정

```bash
# 의존성 패키지 설치
npm install

```

### 2. 로컬 디버깅

* VS Code에서 `F5` 키를 눌러 **Extension Development Host** 창을 실행하여 실시간으로 기능을 테스트할 수 있습니다.
* 코드 수정 시 자동 컴파일을 원하면 아래 명령어를 실행하세요:
```bash
npm run watch

```



### 3. 배포 파일(.vsix) 생성

마켓플레이스 업로드 또는 수동 설치를 위한 패키징 방법입니다.

1. **vsce 설치**:
```bash
npm install -g @vscode/vsce

```


2. **패키징 실행**:
```bash
vsce package

```


* 실행 결과로 `ai-code-assistant-1.0.0.vsix` 파일이 생성됩니다.


3. **수동 설치**: `Extensions: Install from VSIX...` 명령을 통해 생성된 파일을 설치할 수 있습니다.

---

## 🏗 시스템 아키텍처 (Architecture)

본 서비스는 온프레미스 GPU 서버를 활용하여 외부 클라우드 의존성을 최소화하고 보안을 강화했습니다.

* **Client**: VS Code Extension (React + Webview)
* **Backend**: On-premise LLM API Server (`https://jodongik.ddns.net/api/ask`)
* **Model**: Qwen2.5-Coder-7B-Instruct-4bit

---

## 🔗 관련 링크 (Resources)

* **웹 버전 서비스**: [AI Code Assistant Web](https://jodongik.ddns.net/)
* **안드로이드 앱**: [App Download](https://drive.google.com/file/d/1Y7EpEMbYlmpikKGRYoRJctDk4MitTBdQ/view?usp=drive_link)
* **기술 가이드**:
* [온프레미스 LLM 서비스 구축 가이드](https://docs.google.com/presentation/d/14juDt-CWArVXxt9yKmVa58_tTpSFVid-ZzQWhYaRmuo/edit?usp=drive_link)
* [로컬 AI 실행 도구 가이드](https://docs.google.com/presentation/d/1U_TMjyao3YRtHkpe7Pkx-r_9SkiFhQKA9clN9NQRQYo/edit?usp=drive_link)



---

## 📄 라이선스 (License)

Copyright © 2026 **dongik**. All rights reserved.

---
