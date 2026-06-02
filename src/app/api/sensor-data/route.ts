import { NextResponse } from "next/server";
import { supabase } from "../../lib/supabase";

export async function POST(req: Request) {

  const body = await req.json();

  const { temperature, humidity } = body;

  const { error } = await supabase
    .from("sensor_readings")
    .insert([
      {
        temperature,
        humidity
      }
    ]);

  if (error) {
    return NextResponse.json(
      { error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true
  });
}