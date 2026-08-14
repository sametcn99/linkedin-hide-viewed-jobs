import { useEffect, useRef } from "react";
import { Slide, ToastContainer, toast } from "react-toastify";
import type { PopupMessage } from "../settings/types";

type Props = {
	messages: Array<PopupMessage | null>;
};

export function FeedbackToasts({ messages }: Props) {
	const displayedMessages = useRef(new WeakSet<PopupMessage>());

	useEffect(() => {
		for (const message of messages) {
			if (!message || displayedMessages.current.has(message)) continue;

			displayedMessages.current.add(message);
			const showToast = message.error ? toast.error : toast.success;
			showToast(message.text);
		}
	}, [messages]);

	return (
		<ToastContainer
			position="bottom-right"
			autoClose={5000}
			transition={Slide}
			theme="dark"
			stacked
			newestOnTop
			closeOnClick
			pauseOnFocusLoss={false}
			pauseOnHover={false}
			draggable
			aria-label="Notifications"
			toastStyle={{
				background: "#1d2226",
				border: "1px solid #38434f",
				borderRadius: 12,
				boxShadow: "0 12px 32px rgba(0, 0, 0, 0.4)",
				color: "#f3f6f8",
			}}
		/>
	);
}
