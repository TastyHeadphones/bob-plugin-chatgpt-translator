var langCodeMap = {
    "auto": "auto",
    "zh-Hans": "Chinese Simplified",
    "zh-Hant": "Chinese Traditional",
    "en": "English",
    "ja": "Japanese",
    "ko": "Korean",
    "fr": "French",
    "es": "Spanish",
    "de": "German",
    "it": "Italian",
    "ru": "Russian",
    "pt": "Portuguese",
    "nl": "Dutch",
    "pl": "Polish",
    "ar": "Arabic",
    "af": "Afrikaans",
    "am": "Amharic",
    "az": "Azerbaijani",
    "be": "Belarusian",
    "bg": "Bulgarian",
    "bn": "Bengali",
    "bs": "Bosnian",
    "ca": "Catalan",
    "ceb": "Cebuano",
    "co": "Corsican",
    "cs": "Czech",
    "cy": "Welsh",
    "da": "Danish",
    "el": "Greek",
    "eo": "Esperanto",
    "et": "Estonian",
    "eu": "Basque",
    "fa": "Persian",
    "fi": "Finnish",
    "fj": "Fijian",
    "fy": "Frisian",
    "ga": "Irish",
    "gd": "Scots Gaelic",
    "gl": "Galician",
    "gu": "Gujarati",
    "ha": "Hausa",
    "haw": "Hawaiian",
    "he": "Hebrew",
    "hi": "Hindi",
    "hmn": "Hmong",
    "hr": "Croatian",
    "ht": "Haitian Creole",
    "hu": "Hungarian",
    "hy": "Armenian",
    "id": "Indonesian",
    "ig": "Igbo",
    "is": "Icelandic",
    "jw": "Javanese",
    "ka": "Georgian",
    "kk": "Kazakh",
    "km": "Khmer",
    "kn": "Kannada",
    "ku": "Kurdish (Kurmanji)",
    "ky": "Kyrgyz",
    "la": "Latin",
    "lb": "Luxembourgish",
    "lo": "Lao",
    "lt": "Lithuanian",
    "lv": "Latvian",
    "mg": "Malagasy",
    "mi": "Maori",
    "mk": "Macedonian",
    "ml": "Malayalam",
    "mn": "Mongolian",
    "mr": "Marathi",
    "ms": "Malay",
    "mt": "Maltese",
    "my": "Myanmar (Burmese)",
    "ne": "Nepali",
    "no": "Norwegian",
    "ny": "Chichewa",
    "pa": "Punjabi",
    "ps": "Pashto",
    "ro": "Romanian",
    "sd": "Sindhi",
    "si": "Sinhala",
    "sk": "Slovak",
    "sl": "Slovenian",
    "sm": "Samoan",
    "sn": "Shona",
    "so": "Somali",
    "sq": "Albanian",
    "sr": "Serbian",
    "st": "Sesotho",
    "su": "Sundanese",
    "sv": "Swedish",
    "sw": "Swahili",
    "ta": "Tamil",
    "te": "Telugu",
    "tg": "Tajik",
    "th": "Thai",
    "tr": "Turkish",
    "uk": "Ukrainian",
    "ur": "Urdu",
    "uz": "Uzbek",
    "vi": "Vietnamese",
    "xh": "Xhosa",
    "yi": "Yiddish",
    "yo": "Yoruba",
    "zu": "Zulu"
};

function supportLanguages() {
    return Object.keys(langCodeMap);
}

function translate(query, completion) {
    const text = query.text.trim();
    if (!text) {
        completion({
            result: {
                from: query.detectFrom,
                to: query.detectTo,
                toParagraphs: [""]
            }
        });
        return;
    }

    const cookie = $option.cookie;
    if (!cookie) {
        completion({
            error: {
                type: "secret",
                message: "Please set Cookie in plugin options",
                addtion: "You can find it in https://chatgpt.com cookies"
            }
        });
        return;
    }

    const model = $option.model || "gpt-4o";
    const targetLang = langCodeMap[query.detectTo] || query.detectTo;

    // Construct the prompt
    let prompt = `Translate the following text to ${targetLang}. Only output the translated text without any explanation or markdown code blocks unless the original text is code.`;
    if (query.detectTo === "zh-Hans" || query.detectTo === "zh-Hant") {
        prompt = `Translate the following text to ${targetLang}. Only output the translated text. Do not explain.`;
    }

    const payload = {
        action: "next",
        messages: [
            {
                id: generateUUID(),
                author: { role: "user" },
                content: {
                    content_type: "text",
                    parts: [prompt + "\n\n" + text]
                },
                metadata: {}
            }
        ],
        model: model,
        parent_message_id: generateUUID(),
        history_and_training_disabled: true
    };

    $http.post({
        url: "https://chatgpt.com/backend-anon/conversation",
        header: {
            "Content-Type": "application/json",
            "Cookie": cookie,
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://chatgpt.com/translate/",
            "Origin": "https://chatgpt.com"
        },
        body: payload,
        handler: function (resp) {
            if (resp.error) {
                completion({
                    error: {
                        type: "network",
                        message: resp.error.localizedDescription || "Network error"
                    }
                });
                return;
            }

            if (resp.response.statusCode === 401 || resp.response.statusCode === 403) {
                completion({
                    error: {
                        type: "secret",
                        message: "Cookie invalid or expired (Status " + resp.response.statusCode + ")"
                    }
                });
                return;
            }

            if (resp.response.statusCode !== 200) {
                completion({
                    error: {
                        type: "api",
                        message: "ChatGPT API Error: " + resp.response.statusCode
                    }
                });
                return;
            }

            // Handle SSE Stream
            // Bob's $http.post returns the full body in resp.data (as object/string) if not streaming.
            // Since this API is streaming, we might get a chunked response or the full text depending on client behavior.
            // Assuming we get the full text containing multiple "data: ..." lines.

            const rawText = typeof resp.data === 'string' ? resp.data : JSON.stringify(resp.data);
            const lines = rawText.split("\n");
            let finalContent = "";
            let foundFinal = false;

            for (let i = lines.length - 1; i >= 0; i--) {
                const line = lines[i].trim();
                if (line === "data: [DONE]") continue;
                if (line.startsWith("data: ")) {
                    try {
                        const jsonStr = line.substring(6);
                        const json = JSON.parse(jsonStr);
                        if (json.message && json.message.content && json.message.content.parts) {
                            finalContent = json.message.content.parts[0];
                            if (finalContent) {
                                foundFinal = true;
                                break;
                            }
                        }
                    } catch (e) {
                        // ignore parse error for partial lines
                    }
                }
            }

            if (!foundFinal) {
                // Fallback: sometimes the response might not be SSE if non-streaming is enforced (though not standard here)
                // Or if no valid data line was found.
                completion({
                    error: {
                        type: "api",
                        message: "Failed to parse ChatGPT response"
                    }
                });
                return;
            }

            completion({
                result: {
                    from: query.detectFrom,
                    to: query.detectTo,
                    toParagraphs: finalContent.split("\n")
                }
            });
        }
    });
}

function generateUUID() {
    var d = new Date().getTime();
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        d += performance.now(); //use high-precision timer if available
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}
