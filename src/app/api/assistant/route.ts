import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { guidance } from "@/lib/guidance";

export async function POST(req: Request) {
  if (!await getUser()) return NextResponse.json({error: "Unauthorized"}, {status: 401});
  const question = (await req.json().catch(() => null))?.question;
  if (typeof question !== "string" || question.trim().length < 3 || question.length > 2000) {
    return NextResponse.json({error: "Enter a question of 3 to 2,000 characters."}, {status: 400});
  }
  return NextResponse.json({answer: guidance(question), mode: "Rule-based guidance"});
}
