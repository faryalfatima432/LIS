
import { useEffect, useState } from "react";
import {
  FaDatabase,
  FaFlask,
  FaHeartbeat,
  FaServer,
  FaSyncAlt,
} from "react-icons/fa";
import api from "../services/api";

function Home() {
  const [status, setStatus] = useState({
    backend: "Checking...",
    database: "Checking...",
  });

  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);

  const fetchConnectionStatus = async () => {
    try {
      const response = await api.get("/health");

      return {
        backend: response.data.success
          ? "Connected"
          : "Unavailable",
        database: response.data.database?.status || "Unknown",
      };
    } catch {
      return {
        backend: "Disconnected",
        database: "Unavailable",
      };
    }
  };

  useEffect(() => {
    let isActive = true;

    fetchConnectionStatus().then((connectionStatus) => {
      if (!isActive) return;

      setStatus(connectionStatus);
      setLastChecked(new Date().toLocaleTimeString());
      setLoading(false);
    });

    return () => {
      isActive = false;
    };
  }, []);

  const refreshConnection = () => {
    setLoading(true);
    fetchConnectionStatus().then((connectionStatus) => {
      setStatus(connectionStatus);
      setLastChecked(new Date().toLocaleTimeString());
      setLoading(false);
    });
  };

  const statusColor = (value) => {
    if (value === "Connected") return "text-green-600";
    if (value === "Disconnected" || value === "Unavailable") {
      return "text-red-600";
    }
    return "text-amber-600";
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center gap-3">

          <div className="bg-medical-500 p-3 rounded-xl text-white">
            <FaFlask size={28} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              LIS System
            </h1>

            <p className="text-sm text-slate-500">
              Laboratory Information System
            </p>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">

        <div className="bg-gradient-to-r from-medical-700 to-medical-500 rounded-2xl p-8 md:p-12 text-white">

          <p className="text-medical-100 font-medium mb-3">
            STANDALONE LABORATORY MANAGEMENT
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Welcome to LIS
          </h2>

          <p className="text-medical-100 max-w-2xl leading-7">
            A centralized laboratory information system designed
            to manage patients, test orders, samples, laboratory
            results and real analyzer integration.
          </p>

          <div className="mt-7 inline-flex items-center gap-2 bg-white/15 rounded-lg px-4 py-2">
            <FaHeartbeat size={18} />
            Phase 1: Project Foundation
          </div>

        </div>

        <div className="mt-10">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

            <div>
              <h3 className="text-xl font-bold text-slate-800">
                System Connectivity
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Check your application infrastructure.
              </p>
            </div>

            <button
              onClick={refreshConnection}
              disabled={loading}
              className="flex items-center gap-2 bg-medical-600 hover:bg-medical-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg"
            >
              <FaSyncAlt size={17} className={loading ? "animate-spin" : ""} />
              Refresh Status
            </button>

          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

              <div className="flex justify-between items-center">
                <div className="bg-medical-50 text-medical-600 p-3 rounded-lg">
                  <FaServer size={25} />
                </div>

                <span className={`font-semibold ${statusColor(status.backend)}`}>
                  {status.backend}
                </span>
              </div>

              <h4 className="font-bold text-lg mt-5">
                Backend Server
              </h4>

              <p className="text-sm text-slate-500 mt-1">
                Node.js and Express API
              </p>

            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

              <div className="flex justify-between items-center">
                <div className="bg-green-50 text-green-600 p-3 rounded-lg">
                  <FaDatabase size={25} />
                </div>

                <span className={`font-semibold ${statusColor(status.database)}`}>
                  {status.database}
                </span>
              </div>

              <h4 className="font-bold text-lg mt-5">
                Database
              </h4>

              <p className="text-sm text-slate-500 mt-1">
                MongoDB database connection
              </p>

            </div>

          </div>

          <p className="text-xs text-slate-400 mt-4">
            Last checked: {lastChecked || "Not checked"}
          </p>

        </div>

        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-bold text-slate-800 mb-3">
            Project Information
          </h3>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <p><strong>Frontend:</strong> React + Vite</p>
            <p><strong>State:</strong> Redux Toolkit</p>
            <p><strong>Backend:</strong> Node.js + Express</p>
            <p><strong>Database:</strong> MongoDB</p>
            <p><strong>Styling:</strong> Tailwind CSS</p>
            <p><strong>API:</strong> Axios</p>
          </div>
        </div>

      </main>

    </div>
  );
}

export default Home;
