
"use strict";

// ========================================
// 設定
// ========================================

const state = {
    year: "2027",
    event: "Haru",
    team: "",
    target: "STM"
};

const options = {
    event: ["Haru", "Kosen", "DRC", "Club", "Other"],
    team: ["なし", "Other"],
    target: ["STM", "ROS", "Arduino", "Foxglove", "Other"]
};

const fieldNames = {
    year: "大会年度",
    event: "大会の種類",
    team: "チーム名",
    target: "開発対象"
};

// ========================================
// DOM取得
// ========================================

const editor = document.getElementById("editor");
const editorTitle = document.getElementById("editor-title");
const optionsArea = document.getElementById("options");
const customArea = document.getElementById("custom-area");
const customInput = document.getElementById("custom-input");
const customConfirm = document.getElementById("custom-confirm");
const editorClose = document.getElementById("editor-close");

const result = document.getElementById("result");
const copyButton = document.getElementById("copy-button");
const teamSeparator = document.getElementById("team-separator");

let currentField = null;

// ========================================
// 年度の全角数字を半角に変換
// ========================================

function normalizeYear(value) {
    return value
        .replace(/[０-９]/g, char =>
            String.fromCharCode(char.charCodeAt(0) - 0xFEE0)
        )
        .replace(/[^0-9]/g, "");
}

// ========================================
// リポジトリ名の生成
// ========================================

function generateName() {
    const parts = [
        state.year,
        state.event,
        "Robocon",
        state.team,
        state.target
    ];

    return parts.filter(part => part !== "").join("_");
}

// ========================================
// 画面更新
// ========================================

function updateDisplay() {
    document.querySelector('[data-field="year"]').textContent =
        state.year || "年度";

    document.querySelector('[data-field="event"]').textContent =
        state.event;

    document.querySelector('[data-field="team"]').textContent =
        state.team || "チーム名";

    document.querySelector('[data-field="target"]').textContent =
        state.target;

    teamSeparator.classList.toggle("hidden", state.team === "");

    result.value = generateName();
}

// ========================================
// 編集画面を開く
// ========================================

function openEditor(field) {
    currentField = field;

    editor.classList.remove("hidden");
    editorTitle.textContent = fieldNames[field] + "を選択";

    optionsArea.innerHTML = "";
    customArea.classList.add("hidden");
    customInput.value = "";

    // 年度は数字入力
    if (field === "year") {
        const input = document.createElement("input");

        input.type = "text";
        input.inputMode = "numeric";
        input.placeholder = "例：2027";
        input.value = state.year;

        input.addEventListener("input", () => {
            input.value = normalizeYear(input.value);
        });

        const confirm = document.createElement("button");
        confirm.className = "option-button";
        confirm.textContent = "決定";

        confirm.addEventListener("click", () => {
            state.year = input.value;
            updateDisplay();
            closeEditor();
        });

        optionsArea.append(input, confirm);
        return;
    }

    // 選択肢の生成
    options[field].forEach(option => {
        const button = document.createElement("button");

        button.className = "option-button";
        button.textContent = option;

        button.addEventListener("click", () => {
            if (option === "Other") {
                showCustomInput();
                return;
            }

            if (field === "team" && option === "なし") {
                state.team = "";
            } else {
                state[field] = option;
            }

            updateDisplay();
            closeEditor();
        });

        optionsArea.appendChild(button);
    });
}

// ========================================
// Other入力欄
// ========================================

function showCustomInput() {
    customArea.classList.remove("hidden");
    customInput.focus();
}

function confirmCustomInput() {
    const value = customInput.value.trim();

    if (value === "") {
        return;
    }

    state[currentField] = value;

    updateDisplay();
    closeEditor();
}

// ========================================
// 編集画面を閉じる
// ========================================

function closeEditor() {
    editor.classList.add("hidden");
    currentField = null;
}

// ========================================
// コピー処理
// ========================================

async function copyName() {
    const name = generateName();

    try {
        await navigator.clipboard.writeText(name);
    } catch {
        result.focus();
        result.select();

        const copied = document.execCommand("copy");

        if (!copied) {
            return;
        }
    }

    copyButton.textContent = "Copied!";
    
    setTimeout(() => {
        copyButton.textContent = "Copy";
    }, 1500);
}

// ========================================
// イベント登録
// ========================================

document.querySelectorAll(".name-part[data-field]").forEach(button => {
    button.addEventListener("click", () => {
        openEditor(button.dataset.field);
    });
});

customConfirm.addEventListener("click", confirmCustomInput);

customInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        confirmCustomInput();
    }
});

editorClose.addEventListener("click", closeEditor);

copyButton.addEventListener("click", copyName);

// ========================================
// 初期化
// ========================================

updateDisplay();
