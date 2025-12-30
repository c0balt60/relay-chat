import { FormEvent, useState } from "react";

function InputBar({ onSend }: {onSend: (content: string) => void}) {
    const [text, setText] = useState("");

    const captureText = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        console.log(text)

        onSend(text)

        setText("")
    }

    return (
        <form className="input-bar" autoComplete="off" onSubmit={captureText}>
            <input id="input" type="text" value={text} placeholder="Message general" onChange={(e) => setText(e.target.value)}/>
            <button>&gt;</button>
        </form>
    );
}

export default InputBar
