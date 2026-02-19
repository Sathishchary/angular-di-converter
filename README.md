# Angular DI Converter

A VS Code extension that converts Angular constructor dependency
injection to modern `inject()` syntax automatically.

------------------------------------------------------------------------

## ✨ Features

Convert this:

``` ts
constructor(
  public cbpService: CbpExeService,
  private cdr: ChangeDetectorRef
) {}
```

Into this:

``` ts
public cbpService = inject(CbpExeService);
private cdr = inject(ChangeDetectorRef);
```

------------------------------------------------------------------------

### ✅ Supported Patterns

-   public, private, protected modifiers\
-   @Inject(TOKEN)\
-   @Optional()\
-   @Self()\
-   @SkipSelf()\
-   @Host()\
-   Multiple constructor parameters\
-   Full constructor block or selected parameters

------------------------------------------------------------------------

## 🚀 How To Use

### Method 1: Convert Selected Constructor Parameters (Recommended)

1.  Open your Angular TypeScript file.

2.  Select constructor parameters.

3.  Press:

    Ctrl + Shift + I

OR

Right click → Convert Selected DI to inject()

------------------------------------------------------------------------

### Method 2: Convert Using Command Palette

1.  Press:

    Ctrl + Shift + P

2.  Search:

    Convert Constructor DI to inject()

3.  Paste your constructor parameters when prompted.

------------------------------------------------------------------------

## 📦 Requirements

-   VS Code version 1.85.0 or higher
-   Angular 14 or higher recommended for inject API support

------------------------------------------------------------------------

## 🛠 Installation

### Install from VSIX File

1.  Open VS Code.
2.  Go to Extensions panel.
3.  Click the three dot menu.
4.  Select Install from VSIX.
5.  Choose the generated `.vsix` file.

------------------------------------------------------------------------

## 🧪 Development Setup

Clone the repository:

``` bash
git clone https://github.com/your-username/angular-di-converter.git
cd angular-di-converter
npm install
npm run compile
```

To run in development mode:

Press F5 to launch Extension Development Host.

------------------------------------------------------------------------

## 🔮 Future Improvements

-   Automatically remove constructor block
-   Automatically add inject import
-   Improve formatting and indentation
-   Detect entire constructor without manual selection
-   Batch conversion for full files

------------------------------------------------------------------------

## 📄 License

MIT License
