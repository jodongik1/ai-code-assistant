import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    const provider = new M4ChatProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('ai-code-assistant-view', provider)
    );
}

class M4ChatProvider implements vscode.WebviewViewProvider {
    constructor(private readonly _extensionUri: vscode.Uri) {}

    public resolveWebviewView(webviewView: vscode.WebviewView) {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(message => {
            if (message.command === 'insertCode') {
                const editor = vscode.window.activeTextEditor;
                if (editor) {
                    editor.edit(editBuilder => {
                        // 선택 영역이 있으면 대체, 없으면 커서 위치에 삽입
                        editBuilder.replace(editor.selection, message.code);
                    });
                    vscode.window.showInformationMessage('코드가 에디터에 삽입되었습니다.');
                }
            }
        });
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <script src="https://cdn.tailwindcss.com"></script>
                <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
                <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" />
                <style>
                    :root {
                        --bg: var(--vscode-sideBar-background);
                        --fg: var(--vscode-foreground);
                        --border: var(--vscode-panel-border);
                        --input-bg: var(--vscode-input-background);
                        --input-fg: var(--vscode-input-foreground);
                    }
                    body { margin: 0; padding: 0; background-color: var(--bg); color: var(--fg); font-family: var(--vscode-font-family); font-size: 13px; overflow: hidden; }
                    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                    .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--vscode-scrollbarSlider-background); border-radius: 10px; }
                    
                    /* Markdown & Prism CSS */
                    .chat-msg pre { background: #1e1e1e !important; padding: 12px; border-radius: 6px; position: relative; margin: 10px 0; overflow-x: auto; border: 1px solid #333; }
                    pre[class*="language-"], code[class*="language-"] {
                        font-family: 'Consolas', 'Monaco', monospace !important;
                        font-size: 12px !important;
                        text-shadow: none !important;
                    }
                    
                    /* Code Action Buttons */
                    .action-btn-container { position: absolute; top: 5px; right: 5px; display: flex; gap: 4px; z-index: 50; opacity: 0; transition: opacity 0.2s; }
                    pre:hover .action-btn-container { opacity: 1; }
                    .action-btn { background: #333; color: #eee; border: 1px solid #555; padding: 2px 8px; border-radius: 4px; font-size: 10px; cursor: pointer; font-weight: bold; }
                    .action-btn:hover { background: #444; border-color: #777; color: white; }
                    .copy-btn.copied { background: #28a745; border-color: #28a745; color: white; }
                    
                    .chat-msg p { margin-bottom: 8px; line-height: 1.6; }
                </style>
            </head>
            <body>
                <div id="root"></div>

                <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
                <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
                <script src="https://unpkg.com/babel-standalone@6/babel.min.js"></script>
                
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-javascript.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-typescript.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-java.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-c.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-cpp.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-go.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-rust.min.js"></script>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-json.min.js"></script>

                <script type="text/babel">
                    const { useState, useEffect, useRef } = React;
                    const vscode = acquireVsCodeApi();

                    // Marked 설정: Prism 하이라이팅 연동
                    marked.setOptions({
                        highlight: function(code, lang) {
                            if (window.Prism && lang && Prism.languages[lang]) {
                                return Prism.highlight(code, Prism.languages[lang], lang);
                            }
                            return code; 
                        },
                        langPrefix: 'language-'
                    });

                    function App() {
                        const [input, setInput] = useState('');
                        const [messages, setMessages] = useState([]);
                        const [isLoading, setIsLoading] = useState(false);
                        const scrollRef = useRef(null);
                        const abortControllerRef = useRef(null);

                        // 메시지 수신 시 스크롤 및 하이라이트 재실행
                        useEffect(() => {
                            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                            if (window.Prism) Prism.highlightAll();
                        }, [messages]);

                        // 버튼 클릭 이벤트 위임
                        useEffect(() => {
                            const handleClick = (e) => {
                                const target = e.target.closest('.action-btn');
                                if (!target) return;
                                const code = target.getAttribute('data-code');
                                if (target.classList.contains('copy-btn')) {
                                    navigator.clipboard.writeText(code).then(() => {
                                        const originalText = target.innerText;
                                        target.innerText = 'Copied!';
                                        target.classList.add('copied');
                                        setTimeout(() => {
                                            target.innerText = originalText;
                                            target.classList.remove('copied');
                                        }, 2000);
                                    });
                                } else if (target.classList.contains('ins-btn')) {
                                    vscode.postMessage({ command: 'insertCode', code: code });
                                }
                            };
                            document.addEventListener('click', handleClick);
                            return () => document.removeEventListener('click', handleClick);
                        }, []);

                        const renderMarkdown = (content) => {
                            if (!content) return '';
                            const rawHtml = marked.parse(content);
                            const tempDiv = document.createElement('div');
                            tempDiv.innerHTML = rawHtml;

                            tempDiv.querySelectorAll('pre').forEach(pre => {
                                const codeTag = pre.querySelector('code');
                                const codeText = codeTag ? codeTag.innerText.trim() : pre.innerText.trim();
                                
                                const btnContainer = document.createElement('div');
                                btnContainer.className = 'action-btn-container';
                                btnContainer.innerHTML = \`
                                    <button class="action-btn copy-btn" data-code="\${codeText.replace(/"/g, '&quot;')}" title="Copy">Copy</button>
                                    <button class="action-btn ins-btn" data-code="\${codeText.replace(/"/g, '&quot;')}" title="Insert">Insert</button>
                                \`;
                                pre.appendChild(btnContainer);
                            });
                            return tempDiv.innerHTML;
                        };

                        const handleStop = () => {
                            if (abortControllerRef.current) {
                                abortControllerRef.current.abort();
                                setIsLoading(false);
                            }
                        };

                        const sendMessage = async () => {
                            if (!input.trim() || isLoading) return;
                            abortControllerRef.current = new AbortController();
                            const userText = input;
                            setMessages(prev => [...prev, { role: 'user', content: userText }, { role: 'bot', content: '' }]);
                            setInput('');
                            setIsLoading(true);

                            try {
                                const response = await fetch('https://jodongik.ddns.net/api/ask', {
                                    method: 'POST',
                                    headers: {'Content-Type': 'application/json'},
                                    body: JSON.stringify({ prompt: userText }),
                                    signal: abortControllerRef.current.signal
                                });

                                const reader = response.body.getReader();
                                const decoder = new TextDecoder();
                                let fullText = "";

                                while (true) {
                                    const { done, value } = await reader.read();
                                    if (done) break;
                                    const chunk = decoder.decode(value);
                                    const lines = chunk.split('\\n');
                                    for (const line of lines) {
                                        if (line.startsWith('data: ')) {
                                            const data = JSON.parse(line.slice(6));
                                            fullText += data.text;
                                            setMessages(prev => {
                                                const newMsgs = [...prev];
                                                newMsgs[newMsgs.length - 1].content = fullText;
                                                return newMsgs;
                                            });
                                        }
                                    }
                                }
                            } catch (err) {
                                if (err.name !== 'AbortError') {
                                    setMessages(prev => [...prev, { role: 'bot', content: '에러: ' + err.message }]);
                                }
                            } finally {
                                setIsLoading(false);
                                abortControllerRef.current = null;
                            }
                        };

                        return (
                            <div className="flex flex-col h-screen overflow-hidden">
                                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar" ref={scrollRef}>
                                    {messages.length === 0 && (
                                        <div className="h-full flex flex-col items-center justify-center opacity-20 mt-20 text-center">
                                            <div className="text-4xl font-bold mb-2">AI Assistant</div>
                                            <p>Qwen2.5-Coder-7B-Instruct-4bit</p>
                                        </div>
                                    )}
                                    {messages.map((msg, i) => (
                                        <div key={i} className="mb-6 chat-msg">
                                            <div className="text-[10px] font-bold opacity-30 mb-1 uppercase tracking-widest">{msg.role}</div>
                                            <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content || (isLoading && i === messages.length - 1 ? '...' : '')) }} />
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="p-3 border-t border-[var(--border)] shrink-0 bg-[var(--bg)]">
                                    <textarea 
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                                        className="w-full bg-[var(--input-bg)] text-[var(--input-fg)] border border-[var(--border)] p-2 rounded outline-none focus:border-blue-500 text-[13px] custom-scrollbar"
                                        rows="3"
                                        placeholder="질문을 입력하세요..."
                                    />
                                    
                                    {!isLoading ? (
                                        <button onClick={sendMessage} className="w-full mt-2 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition-all">전송</button>
                                    ) : (
                                        <button onClick={handleStop} className="w-full mt-2 bg-red-600 text-white py-2 rounded font-bold hover:bg-red-700 flex items-center justify-center gap-2">
                                            <span className="w-2 h-2 bg-white rounded-sm animate-pulse"></span> 응답 중지
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    }

                    const root = ReactDOM.createRoot(document.getElementById('root'));
                    root.render(<App />);
                </script>
            </body>
            </html>
        `;
    }
}