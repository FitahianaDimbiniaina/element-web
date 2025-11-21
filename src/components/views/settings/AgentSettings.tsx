import React, { useState, FC } from "react";
import { _t, type TranslationKey } from "../../../languageHandler";

interface AgentSettingsProps {
    placeholder?: string;
    onSave?: (agent: string, key: string) => void;
}

interface AgentRow {
    id: number;
    agent: string;
    key: string;
    status: string | React.ReactNode;
}

const AgentSettings: FC<AgentSettingsProps> = ({ placeholder, onSave }) => {
    const [rows, setRows] = useState<AgentRow[]>([
        { id: 1, agent: "elektra", key: "", status: "" },
    ]);

    const agentOptions: readonly string[] = ["elektra", "aurelia", "turing"];

    const handlePaste = async (id: number) => {
        try {
            const text = await navigator.clipboard.readText();
            setRows(prevRows =>
                prevRows.map(r => (r.id === id ? { ...r, key: text } : r))
            );
        } catch {
            setRows(prevRows =>
                prevRows.map(r =>
                    r.id === id
                        ? { ...r, status: _t("settings|agent_settings|clipboard_fail" as TranslationKey) }
                        : r
                )
            );
        }
    };

    const handleSave = (id: number) => {
        const row = rows.find(r => r.id === id);
        if (!row) return;

        if (!row.key.trim()) {
            setRows(prevRows =>
                prevRows.map(r =>
                    r.id === id
                        ? { ...r, status: _t("settings|agent_settings|enter_valid_key" as TranslationKey) }
                        : r
                )
            );
            return;
        }

        onSave?.(row.agent, row.key);

        setRows(prevRows =>
            prevRows.map(r =>
                r.id === id
                    ? { ...r, status: _t("settings|agent_settings|key_saved" as TranslationKey, { agent: row.agent }) }
                    : r
            )
        );

        setTimeout(() => {
            setRows(prevRows =>
                prevRows.map(r => (r.id === id ? { ...r, status: "" } : r))
            );
        }, 2000);
    };

    const handleChange = (id: number, field: "agent" | "key", value: string) => {
        setRows(prevRows => prevRows.map(r => (r.id === id ? { ...r, [field]: value } : r)));
    };

    const addRow = () => {
        const newId = rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
        setRows(prevRows => [...prevRows, { id: newId, agent: "elektra", key: "", status: "" }]);
    };

    const removeRow = (id: number) => {
        setRows(prevRows => prevRows.filter(r => r.id !== id));
    };

    return (
        <div style={{ fontFamily: "sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3>{_t("settings|agent_settings|agent_keys" as TranslationKey)}</h3>
                <button
                    onClick={addRow}
                    style={{
                        fontSize: "1.2em",
                        fontWeight: 600,
                        padding: "0.2em 0.5em",
                        borderRadius: "6px",
                        border: "none",
                        backgroundColor: "#000",
                        color: "#fff",
                        cursor: "pointer"
                    }}
                    title={_t("settings|agent_settings|add_row" as TranslationKey)}
                >
                    +
                </button>
            </div>

            {rows.map(row => (
                <div
                    key={row.id}
                    style={{
                        marginTop: "1em",
                        padding: "1em",
                        border: "1px solid #e0e0e0",
                        borderRadius: "10px",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                        position: "relative"
                    }}
                >
                    {/* Delete button */}
                    <button
                        onClick={() => removeRow(row.id)}
                        style={{
                            position: "absolute",
                            top: "0.5em",
                            right: "0.5em",
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                            fontSize: "1.2em",
                            color: "#dc3545",
                            fontWeight: 600
                        }}
                        title={_t("settings|agent_settings|remove" as TranslationKey)}
                    >
                        ×
                    </button>

                    <label style={{ display: "block", marginBottom: "0.5em", fontWeight: 600 }}>
                        {_t("settings|agent_settings|agent" as TranslationKey)}
                    </label>
                    <select
                        value={row.agent}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            handleChange(row.id, "agent", e.target.value)
                        }
                        style={{ width: "100%", padding: "0.5em", borderRadius: "6px", border: "1px solid #ccc", marginBottom: "1em" }}
                    >
                        {agentOptions.map(a => (
                            <option key={a} value={a}>{a}</option>
                        ))}
                    </select>

                    <label style={{ display: "block", marginBottom: "0.5em", fontWeight: 600 }}>
                        {_t("settings|agent_settings|agent_key" as TranslationKey)}
                    </label>
                    <div style={{ position: "relative" }}>
                        <input
                            type="text"
                            value={row.key}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                handleChange(row.id, "key", e.target.value)
                            }
                            placeholder={placeholder ?? (_t("settings|agent_settings|paste_key_here" as TranslationKey) as string)}
                            style={{ width: "100%", padding: "0.5em 2.5em 0.5em 0.5em", borderRadius: "6px", border: "1px solid #ccc", fontSize: "1em" }}
                        />
                        <button
                            onClick={() => handlePaste(row.id)}
                            style={{
                                position: "absolute",
                                right: "0.5em",
                                top: "50%",
                                transform: "translateY(-50%)",
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                padding: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                            title={_t("settings|agent_settings|paste_from_clipboard" as TranslationKey)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>

                    <button
                        onClick={() => handleSave(row.id)}
                        style={{
                            marginTop: "1em",
                            padding: "0.5em 1.5em",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: "#0052cc",
                            color: "#fff",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontSize: "1em"
                        }}
                    >
                        {_t("common|save")}
                    </button>
                    {row.status && (
                        <div
                            style={{
                                marginTop: "0.5em",
                                color: "#4caf50",
                                fontSize: "0.9em"
                            }}
                        >
                            {row.status}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default AgentSettings;
