import * as vscode from 'vscode';

/**
 * Converts Angular constructor DI parameters to inject() syntax.
 * 
 * Input:  "public cbpService: CbpExeService, public cdref: ChangeDetectorRef"
 * Output: "public cbpService = inject(CbpExeService);\npublic cdref = inject(ChangeDetectorRef);"
 */
function convertToInject(input: string): { output: string; count: number } {
    let content = input.trim();

    // Extract from constructor(...) if wrapped
    const constructorMatch = content.match(/constructor\s*\(([\s\S]*)\)/);
    if (constructorMatch) {
        content = constructorMatch[1];
    }

    const params = content
        .split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0);

    const results: string[] = [];

    for (const param of params) {
        // Handle @Inject(TOKEN) decorator
        const injectTokenMatch = param.match(
            /^(?:@\w+\(\)\s*)*@Inject\(([^)]+)\)\s*(?:@\w+\(\)\s*)*(public|private|protected)\s+(\w+)\s*:\s*(\w+)/
        );
        if (injectTokenMatch) {
            const [, token, modifier, name] = injectTokenMatch;
            results.push(`${modifier} ${name} = inject(${token.trim()});`);
            continue;
        }

        // Handle @Optional(), @Self(), @SkipSelf() decorators
        const decoratorMatch = param.match(
            /^((?:@\w+\(\)\s*)*)(public|private|protected)\s+(\w+)\s*:\s*(\w+)/
        );
        if (decoratorMatch) {
            const [, decorators, modifier, name, type] = decoratorMatch;
            const opts: string[] = [];
            if (decorators.includes('@Optional')) opts.push('optional: true');
            if (decorators.includes('@Self')) opts.push('self: true');
            if (decorators.includes('@SkipSelf')) opts.push('skipSelf: true');
            if (decorators.includes('@Host')) opts.push('host: true');

            if (opts.length > 0) {
                results.push(`${modifier} ${name} = inject(${type}, { ${opts.join(', ')} });`);
            } else {
                results.push(`${modifier} ${name} = inject(${type});`);
            }
            continue;
        }

        // Standard pattern: modifier name: Type
        const match = param.match(/^(public|private|protected)\s+(\w+)\s*:\s*(\w+)/);
        if (match) {
            const [, modifier, name, type] = match;
            results.push(`${modifier} ${name} = inject(${type});`);
        }
    }

    return { output: results.join('\n  '), count: results.length };
}

export function activate(context: vscode.ExtensionContext) {
    // Command 1: Convert selected text
    const convertSelection = vscode.commands.registerCommand(
        'angular-di-converter.convertSelection',
        () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage('No active editor found.');
                return;
            }

            const selection = editor.selection;
            const text = editor.document.getText(selection);

            if (!text.trim()) {
                vscode.window.showWarningMessage('Please select constructor parameters to convert.');
                return;
            }

            const { output, count } = convertToInject(text);

            if (count === 0) {
                vscode.window.showWarningMessage('No valid DI parameters found in selection.');
                return;
            }

            editor.edit(editBuilder => {
                editBuilder.replace(selection, output);
            });

            vscode.window.showInformationMessage(
                `Converted ${count} dependencies to inject() syntax.`
            );
        }
    );

    // Command 2: Convert from input box
    const convertFromInput = vscode.commands.registerCommand(
        'angular-di-converter.convert',
        async () => {
            const input = await vscode.window.showInputBox({
                prompt: 'Paste your constructor parameters',
                placeHolder: 'public myService: MyService, public other: OtherService',
            });

            if (!input) return;

            const { output, count } = convertToInject(input);

            if (count === 0) {
                vscode.window.showWarningMessage('No valid DI parameters found.');
                return;
            }

            const editor = vscode.window.activeTextEditor;
            if (editor) {
                editor.edit(editBuilder => {
                    editBuilder.insert(editor.selection.active, output);
                });
                vscode.window.showInformationMessage(
                    `Inserted ${count} inject() statements.`
                );
            } else {
                // Copy to clipboard if no editor
                await vscode.env.clipboard.writeText(output);
                vscode.window.showInformationMessage(
                    `Copied ${count} inject() statements to clipboard.`
                );
            }
        }
    );

    context.subscriptions.push(convertSelection, convertFromInput);
}

export function deactivate() { }