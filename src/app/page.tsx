"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Thermometer,
  Droplets,
  Clock,
  CalendarDays,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

type Reading = {
  id: string;
  temperature: number;
  humidity: number;
  created_at: string;
};
function formatCostaRicaDate(dateString: string) {
  return new Intl.DateTimeFormat("es-CR", {
    timeZone: "America/Costa_Rica",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(dateString));
}
export default function Home() {
  const [data, setData] = useState<Reading[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function loadData() {
    try {
      const res = await fetch("/api/sensor-data");

      const result = await res.json();

      const fixedData = result.map((item: Reading) => ({
        ...item,
        created_at: item.created_at + "Z",
      }));

      setData(fixedData);

    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const itemDate = new Date(item.created_at);

      if (startDate) {
        const start = new Date(startDate);

        if (itemDate < start) return false;
      }

      if (endDate) {
        const end = new Date(endDate);

        end.setHours(23, 59, 59, 999);

        if (itemDate > end) return false;
      }

      return true;
    });
  }, [data, startDate, endDate]);

  const latest = filteredData[0];

 const chartData = [...filteredData]
  .reverse()
  .map((item) => ({
    time: new Intl.DateTimeFormat("es-CR", {
      timeZone: "America/Costa_Rica",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(item.created_at)),
    temperature: Number(item.temperature),
    humidity: Number(item.humidity),
  }));

  return (
    <main className="min-h-screen bg-slate-50">

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* HEADER */}

        <div className="mb-10">

          <h1 className="text-5xl font-bold text-blue-800">
            Weather Station Dashboard
          </h1>

          <p className="text-gray-500 mt-3 text-lg">
            Monitoreo en tiempo real de temperatura y humedad
          </p>

        </div>

        {/* FILTROS */}

        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">

          <div className="flex items-center gap-2 mb-4">

            <CalendarDays
              size={20}
              className="text-blue-700"
            />

            <h2 className="font-semibold text-blue-800">
              Filtrar por fecha
            </h2>

          </div>

          <div className="flex flex-col md:flex-row gap-4">

            <input
              type="date"
              value={startDate}
              onChange={(e) =>
                setStartDate(e.target.value)
              }
              className="border rounded-lg p-3 text-black"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) =>
                setEndDate(e.target.value)
              }
              className="border rounded-lg p-3 text-black"
            />

          </div>

        </div>

        {/* CARDS */}

        <div className="grid md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 hover:shadow-lg transition">

            <div className="flex items-center gap-3">

              <Thermometer
                className="text-blue-700"
                size={28}
              />

              <h2 className="text-gray-600 font-medium">
                Temperatura Actual
              </h2>

            </div>

            <p className="text-5xl font-bold text-blue-900 mt-5">

              {latest
                ? `${latest.temperature}°C`
                : "--"}

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 hover:shadow-lg transition">

            <div className="flex items-center gap-3">

              <Droplets
                className="text-blue-700"
                size={28}
              />

              <h2 className="text-gray-600 font-medium">
                Humedad Actual
              </h2>

            </div>

            <p className="text-5xl font-bold text-blue-900 mt-5">

              {latest
                ? `${latest.humidity}%`
                : "--"}

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 hover:shadow-lg transition">

            <div className="flex items-center gap-3">

              <Clock
                className="text-blue-700"
                size={28}
              />

              <h2 className="text-gray-600 font-medium">
                Última Lectura
              </h2>

            </div>

            <p className="text-lg font-semibold text-blue-900 mt-5">

              {latest
                ? formatCostaRicaDate(
                  latest.created_at
                )
                : "--"}

            </p>

          </div>

        </div>

        {/* HISTORIAL */}

        <div className="bg-white rounded-2xl shadow-md p-6 mb-10">

          <h2 className="text-2xl font-bold text-blue-800 mb-6">

            Historial de Lecturas

          </h2>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>

                <tr className="bg-blue-50">

                  <th className="text-left p-4 text-black">
                    Fecha
                  </th>

                  <th className="text-left p-4 text-black">
                    Temperatura
                  </th>

                  <th className="text-left p-4 text-black">
                    Humedad
                  </th>

                </tr>

              </thead>

              <tbody>

                {filteredData.map((reading) => (

                  <tr
                    key={reading.id}
                    className="border-b hover:bg-slate-50 transition text-blue-700"
                  >

                    <td className="p-4 text-black">
                      {formatCostaRicaDate(
                        reading.created_at
                      )}
                    </td>

                    <td className="p-4 font-medium">

                      🌡 {reading.temperature} °C

                    </td>

                    <td className="p-4 font-medium">

                      💧 {reading.humidity} %

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

        {/* GRAFICO */}

        <div className="bg-white rounded-2xl shadow-md p-6">

          <h2 className="text-2xl font-bold text-blue-800 mb-6">

            Tendencia de Sensores

          </h2>

          <ResponsiveContainer
            width="100%"
            height={450}
          >

            <LineChart data={chartData}>

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis dataKey="time" />

              <YAxis />

              <Tooltip />

              <Legend />

              <Line
                type="monotone"
                dataKey="temperature"
                name="Temperatura °C"
                stroke="#1E40AF"
                strokeWidth={3}
              />

              <Line
                type="monotone"
                dataKey="humidity"
                name="Humedad %"
                stroke="#0EA5E9"
                strokeWidth={3}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

    </main>
  );
}