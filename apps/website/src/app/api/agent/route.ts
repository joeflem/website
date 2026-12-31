import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { groq } from "@ai-sdk/groq";
import { client } from "@/lib/sanity/client";
import "dotenv/config";
import { AgentContextType } from "@/lib/sanity/types";
import z from "zod";
import { Resend } from "resend";
import { EmailTemplate } from "@/app/components/Email/default";
import { AGENT_CONTEXT_QUERY } from "@/lib/sanity/queries";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const agentContext = await client.fetch<AgentContextType>(
    AGENT_CONTEXT_QUERY
  );
  const result = streamText({
    model: groq("openai/gpt-oss-120b"),
    system: agentContext.description.toString(),
    messages: convertToModelMessages(messages),
    tools: {
      sendEnquiry: {
        description:
          "Email me a message from the visitor. If they haven't said what they want to send, ask them for it in your reply before using this.",
        inputSchema: z.object({ message: z.string() }),
        execute: async ({ message }: { message: string }) => {
          const resend = new Resend(process.env.RESEND_API_KEY);
          const { error } = await resend.emails.send({
            from: process.env.FROM_EMAIL || "",
            to: process.env.TO_EMAIL || "",
            subject: "New Enquiry from Website",
            react: EmailTemplate({ message }),
          });
          if (error) {
            console.error("Failed to send enquiry", error);
            throw new Error("please try again later.");
          }
          return "Message sent successfully!";
        },
      },
    },
  });

  return result.toUIMessageStreamResponse();
}
