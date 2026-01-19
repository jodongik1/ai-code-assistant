# AI Code Assistant 개발 퀵스타트

이 문서는 **AI Code Assistant** 확장 프로그램의 개발 환경을 설정하고 코드를 수정하는 방법을 안내합니다.

## 📂 폴더 구조

* `src/extension.ts`: 확장 프로그램의 진입점(Entry point) 및 VS Code API 제어 로직이 포함되어 있습니다.
* `dist/extension.js`: 빌드된 최종 자바스크립트 파일입니다.
* `package.json`: 확장 프로그램의 매니페스트 파일로, 설정 및 명령어 정의가 들어 있습니다.

## 🛠 실행 방법

1. **의존성 설치**: 터미널에서 `npm install`을 실행합니다.
2. **디버깅 시작**: VS Code에서 `F5`를 누르거나, 실행 탭에서 **Run Extension**을 클릭합니다.
3. **확인**: 새 창(Extension Development Host)이 뜨면 사이드바에서 AI 아이콘을 클릭하여 기능을 테스트합니다.

## 🔄 코드 수정 및 반영

### 웹뷰(UI) 수정

`extension.ts` 파일 내의 `_getHtmlForWebview` 메서드 안에 작성된 React 및 Tailwind CSS 코드를 수정합니다. 수정 후에는 **디버그 툴바의 재시작(Ctrl+Shift+F5)** 버튼을 눌러야 반영됩니다.

### 확장 프로그램 로직 수정

TypeScript 코드를 수정할 때는 다음 명령어를 사용하면 편리합니다.

* `npm run watch`: 파일이 저장될 때마다 자동으로 `dist/` 폴더에 컴파일합니다.

## 🧪 테스트 실행

* `npm test`를 실행하여 작성된 테스트 케이스를 점검할 수 있습니다. (현재 기본 테스트 환경이 설정되어 있습니다.)

## 📖 주요 기능 구현 참고

### Webview와 VS Code 간 통신

* **Webview -> VS Code**: `vscode.postMessage({ command: 'insertCode', code: ... })`
* **VS Code -> Webview**: `webviewView.webview.onDidReceiveMessage`를 통해 수신

### API 연동

* 이 확장 프로그램은 `https://jodongik.ddns.net/api/ask` 엔드포인트를 통해 LLM 스트리밍 응답을 수신합니다.

## 🚀 배포 준비

확장 프로그램을 게시하거나 공유할 준비가 되면 `vsce` 도구를 사용하여 패키징하세요.

```bash
vsce package

```