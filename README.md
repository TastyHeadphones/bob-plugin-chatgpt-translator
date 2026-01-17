# Bob Plugin ChatGPT Web Translator

Unofficial [Bob](https://github.com/ripperhe/Bob) plugin that uses the ChatGPT Web API for text translation.

## Features

- **Free**: Uses your existing ChatGPT web session.
- **High Quality**: Uses `gpt-4o` (or the latest model available to your account) for natural translations.
- **Multilingual**: Supports all languages supported by Bob.

## Installation

1. Download the latest `.bobplugin` release (or package it yourself).
2. Double-click the file to install it into Bob.

## Configuration

This plugin requires your browser's **Cookie** to authenticate requests and bypass Cloudflare protection.

### How to get the Cookie

1. Open [https://chatgpt.com/translate/](https://chatgpt.com/translate/) in your browser (Chrome, Edge, Safari, etc.).
2. Change the language to something else (e.g. English -> Spanish) and type a word to make sure it works.
3. Open **Developer Tools** (Right-click -> Inspect, or press `F12` / `Cmd+Opt+I`).
4. Go to the **Network** tab.
5. Filter by `XHR` or search for `conversation`.
6. Click on the latest request to `conversation` (or `backend-anon/conversation`).
7. In the **Headers** tab, scroll down to **Request Headers**.
8. Find the `Cookie` header.
9. **Right-click** the value of the Cookie header and select **Copy value**.
10. Paste the copied string into the **Cookie** field in the Bob plugin settings.

### Other Options

- **Model Name**: Defaults to `gpt-4o`. You can change it if you know what you are doing (e.g., `gpt-4o-mini`).

## Troubleshooting

- **403 Forbidden / 401 Unauthorized**:
    - Your cookie might have expired. Refresh the page in your browser and get a new cookie.
    - Ensure you copied the *entire* cookie string.
- **Network Error**:
    - Check your internet connection.
    - Check if [chatgpt.com](https://chatgpt.com) is accessible from your network.

## Disclaimer

This is an unofficial plugin and is not affiliated with OpenAI. The API endpoint (`backend-anon/conversation`) is internal and subject to change at any time.
