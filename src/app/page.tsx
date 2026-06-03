"use client";

import { useEffect, useState } from "react";

type Reading = {
  id: string;
  temperature: number;
  humidity: number;
  created_at: string;
};

export default function Home() {
  const [data, setData] = useState<Reading[]>([]);

  async function loadData() {
    const res = await fetch("/api/sensor-data");
    const result = await res.json();
    setData(result);
  }

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const latest = data[0];

  return (
    <main className="p-8 max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-8">
        Weather Station Dashboard
      </h1>

      <div className="grid md:grid-cols-3 gap-4 mb-8">

        <div className="border rounded-lg p-6 shadow">
          <h2 className="text-gray-500">
            Temperatura Actual
          </h2>

          <p className="text-4xl font-bold">
            {latest?.temperature ?? "--"} °C
          </p>
        </div>

        <div className="border rounded-lg p-6 shadow">
          <h2 className="text-gray-500">
            Humedad Actual
          </h2>

          <p className="text-4xl font-bold">
            {latest?.humidity ?? "--"} %
          </p>
        </div>

        <div className="border rounded-lg p-6 shadow">
          <h2 className="text-gray-500">
            Última Lectura
          </h2>

          <p className="text-lg">
            {latest
              ? new Date(
                  latest.created_at
                ).toLocaleString()
              : "--"}
          </p>
        </div>

      </div>

      <div className="border rounded-lg p-6 shadow">
        <h2 className="text-2xl font-bold mb-4">
          Historial
        </h2>

        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">
                Fecha
              </th>
              <th className="text-left p-2">
                Temperatura
              </th>
              <th className="text-left p-2">
                Humedad
              </th>
            </tr>
          </thead>

          <tbody>
            {data.map((reading) => (
              <tr
                key={reading.id}
                className="border-b"
              >
                <td className="p-2">
                  {new Date(
                    reading.created_at
                  ).toLocaleString()}
                </td>

                <td className="p-2">
                  {reading.temperature} °C
                </td>

                <td className="p-2">
                  {reading.humidity} %
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}