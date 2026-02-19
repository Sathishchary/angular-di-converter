"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
var vscode = require("vscode");
/**
 * Converts Angular constructor DI parameters to inject() syntax.
 *
 * Input:  "public cbpService: CbpExeService, public cdref: ChangeDetectorRef"
 * Output: "public cbpService = inject(CbpExeService);\npublic cdref = inject(ChangeDetectorRef);"
 */
function convertToInject(input) {
    var content = input.trim();
    // Extract from constructor(...) if wrapped
    var constructorMatch = content.match(/constructor\s*\(([\s\S]*)\)/);
    if (constructorMatch) {
        content = constructorMatch[1];
    }
    var params = content
        .split(',')
        .map(function (p) { return p.trim(); })
        .filter(function (p) { return p.length > 0; });
    var results = [];
    for (var _i = 0, params_1 = params; _i < params_1.length; _i++) {
        var param = params_1[_i];
        // Handle @Inject(TOKEN) decorator
        var injectTokenMatch = param.match(/^(?:@\w+\(\)\s*)*@Inject\(([^)]+)\)\s*(?:@\w+\(\)\s*)*(public|private|protected)\s+(\w+)\s*:\s*(\w+)/);
        if (injectTokenMatch) {
            var token = injectTokenMatch[1], modifier = injectTokenMatch[2], name_1 = injectTokenMatch[3];
            results.push("".concat(modifier, " ").concat(name_1, " = inject(").concat(token.trim(), ");"));
            continue;
        }
        // Handle @Optional(), @Self(), @SkipSelf() decorators
        var decoratorMatch = param.match(/^((?:@\w+\(\)\s*)*)(public|private|protected)\s+(\w+)\s*:\s*(\w+)/);
        if (decoratorMatch) {
            var decorators = decoratorMatch[1], modifier = decoratorMatch[2], name_2 = decoratorMatch[3], type = decoratorMatch[4];
            var opts = [];
            if (decorators.includes('@Optional'))
                opts.push('optional: true');
            if (decorators.includes('@Self'))
                opts.push('self: true');
            if (decorators.includes('@SkipSelf'))
                opts.push('skipSelf: true');
            if (decorators.includes('@Host'))
                opts.push('host: true');
            if (opts.length > 0) {
                results.push("".concat(modifier, " ").concat(name_2, " = inject(").concat(type, ", { ").concat(opts.join(', '), " });"));
            }
            else {
                results.push("".concat(modifier, " ").concat(name_2, " = inject(").concat(type, ");"));
            }
            continue;
        }
        // Standard pattern: modifier name: Type
        var match = param.match(/^(public|private|protected)\s+(\w+)\s*:\s*(\w+)/);
        if (match) {
            var modifier = match[1], name_3 = match[2], type = match[3];
            results.push("".concat(modifier, " ").concat(name_3, " = inject(").concat(type, ");"));
        }
    }
    return { output: results.join('\n  '), count: results.length };
}
function activate(context) {
    var _this = this;
    // Command 1: Convert selected text
    var convertSelection = vscode.commands.registerCommand('angular-di-converter.convertSelection', function () {
        var editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('No active editor found.');
            return;
        }
        var selection = editor.selection;
        var text = editor.document.getText(selection);
        if (!text.trim()) {
            vscode.window.showWarningMessage('Please select constructor parameters to convert.');
            return;
        }
        var _a = convertToInject(text), output = _a.output, count = _a.count;
        if (count === 0) {
            vscode.window.showWarningMessage('No valid DI parameters found in selection.');
            return;
        }
        editor.edit(function (editBuilder) {
            editBuilder.replace(selection, output);
        });
        vscode.window.showInformationMessage("Converted ".concat(count, " dependencies to inject() syntax."));
    });
    // Command 2: Convert from input box
    var convertFromInput = vscode.commands.registerCommand('angular-di-converter.convert', function () { return __awaiter(_this, void 0, void 0, function () {
        var input, _a, output, count, editor;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, vscode.window.showInputBox({
                        prompt: 'Paste your constructor parameters',
                        placeHolder: 'public myService: MyService, public other: OtherService',
                    })];
                case 1:
                    input = _b.sent();
                    if (!input)
                        return [2 /*return*/];
                    _a = convertToInject(input), output = _a.output, count = _a.count;
                    if (count === 0) {
                        vscode.window.showWarningMessage('No valid DI parameters found.');
                        return [2 /*return*/];
                    }
                    editor = vscode.window.activeTextEditor;
                    if (!editor) return [3 /*break*/, 2];
                    editor.edit(function (editBuilder) {
                        editBuilder.insert(editor.selection.active, output);
                    });
                    vscode.window.showInformationMessage("Inserted ".concat(count, " inject() statements."));
                    return [3 /*break*/, 4];
                case 2: 
                // Copy to clipboard if no editor
                return [4 /*yield*/, vscode.env.clipboard.writeText(output)];
                case 3:
                    // Copy to clipboard if no editor
                    _b.sent();
                    vscode.window.showInformationMessage("Copied ".concat(count, " inject() statements to clipboard."));
                    _b.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    }); });
    context.subscriptions.push(convertSelection, convertFromInput);
}
function deactivate() { }
