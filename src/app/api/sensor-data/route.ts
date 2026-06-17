import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const apiKey =
    req.headers.get("x-api-key");

  if (
    apiKey !==
    process.env.IOT_API_KEY
  ) {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      }
    );
  }
  const body = await req.json();

  const { device_id, temperature, humidity } = body;

  if (
    temperature < -50 ||
    temperature > 80
  ) {
    return NextResponse.json(
      {
        error:
          "Temperatura inválida",
      },
      {
        status: 400,
      }
    );
  }

  if (
    humidity < 0 ||
    humidity > 100
  ) {
    return NextResponse.json(
      {
        error:
          "Humedad inválida",
      },
      {
        status: 400,
      }
    );
  }

  const { error } = await supabase
    .from("sensor_readings")
    .insert([
      {
        device_id,
        temperature,
        humidity
      }
    ]);

  const logResult = await supabase
    .from("api_logs")
    .insert([
      {
        device_id,
        event_type: "SENSOR_WRITTING",
        message: "Escritura recibida",
      },
    ]);

  console.log("LOG RESULT:", logResult);
  if (error) {
    await supabase
      .from("api_logs")
      .insert([
        {
          device_id,
          event_type:
            "Error",
          message:
            "Error al insertar lectura"
        }
      ]);
    return NextResponse.json({ error }, { status: 500 });

  }

  return NextResponse.json({ success: true });
}

export async function GET() {
  const { data, error } = await supabase
    .from("sensor_readings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);


  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json(data);
}