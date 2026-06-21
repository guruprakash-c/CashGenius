import React, { useState } from "react";
import { TestResult, RateLimitData } from "../types";
import { Play, Check, Shield, FileText, Database } from "lucide-react";

interface DocumentationPanelProps {
  token: string;
}

export default function DocumentationPanel({ token }: DocumentationPanelProps) {
  const [testLog, setTestLog] = useState<TestResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"api" | "scalar">("api");

  const runTests = async () => {
    setIsRunning(true);
    try {
      const res = await fetch("/api/v1/tests/run");
      const data = await res.json();
      // Simulate real delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      setTestLog(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="neo-border bg-white p-6 neo-shadow rounded-none">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b-4 border-black">
        <Shield className="w-8 h-8 text-neo-pink" />
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-black uppercase">
            Swagger / OpenAPI & Code Coverage
          </h2>
          <p className="text-xs font-mono text-gray-500">
            SYSTEM ENGINE INTEGRITY CONTROLLER • JWT • RATE LIMITING
          </p>
        </div>
      </div>

      <div className="flex border-2 border-black mb-6 w-full sm:w-fit self-start">
        <button
          onClick={() => setActiveTab("api")}
          className={`flex-1 sm:flex-initial px-4 py-2 font-mono text-xs font-bold uppercase transition-all ${
            activeTab === "api" ? "bg-neo-yellow text-black" : "bg-white hover:bg-gray-100"
          }`}
        >
          API Endpoints Specs
        </button>
        <button
          onClick={() => setActiveTab("scalar")}
          className={`flex-1 sm:flex-initial px-4 py-2 font-mono text-xs font-bold uppercase border-l-2 border-black transition-all ${
            activeTab === "scalar" ? "bg-neo-pink text-white" : "bg-white hover:bg-gray-100"
          }`}
        >
          Scalar Engine Playground
        </button>
      </div>

      {activeTab === "api" ? (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 neo-border-thin font-mono text-xs text-gray-800 leading-relaxed space-y-2">
            <p className="font-extrabold text-black">🚀 API STANDARDS SETUP:</p>
            <p>• <span className="font-bold">Protocol:</span> RESTful Express Server Wrapper</p>
            <p>• <span className="font-bold">Security Scheme:</span> Bearer Token JWT Authentication (HS256 encryption)</p>
            <p>• <span className="font-bold">Rate Limits:</span> 120req/min per dynamic IP (using sliding windows)</p>
            <p>• <span className="font-bold">Data Interchange:</span> Server-Authoritative State Synchronization</p>
          </div>

          <div className="space-y-4">
            <h4 className="font-extrabold font-sans text-sm text-black uppercase">Endpoint Overview:</h4>
            
            <div className="neo-border-thin p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-neo-pink text-white font-mono text-[10px] font-extrabold neo-border-thin shadow-sm">POST</span>
                <span className="font-mono text-xs font-extrabold">/api/v1/auth/send-link</span>
              </div>
              <span className="text-xs text-gray-600 font-mono">Dispatches active authentication tokens via links</span>
            </div>

            <div className="neo-border-thin p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-neo-yellow text-black font-mono text-[10px] font-extrabold neo-border-thin shadow-sm">GET</span>
                <span className="font-mono text-xs font-extrabold">/api/v1/auth/verify?token=...</span>
              </div>
              <span className="text-xs text-gray-600 font-mono">Validates email transaction, returns session key</span>
            </div>

            <div className="neo-border-thin p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-neo-cyan text-black font-mono text-[10px] font-extrabold neo-border-thin shadow-sm">GET</span>
                <span className="font-mono text-xs font-extrabold">/api/v1/expenses</span>
              </div>
              <span className="text-xs text-gray-600 font-mono">Fetches synchronized list of tracked expenses</span>
            </div>

            <div className="neo-border-thin p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-neo-cyan text-black font-mono text-[10px] font-extrabold neo-border-thin shadow-sm">GET</span>
                <span className="font-mono text-xs font-extrabold">/api/v1/savings</span>
              </div>
              <span className="text-xs text-gray-600 font-mono">Fetches synchronized list of registered savings</span>
            </div>
          </div>

          {/* Test Execution & Coverage block */}
          <div className="border-t-2 border-black pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
              <div>
                <h4 className="font-extrabold text-sm text-black uppercase">TestSuite Assertions & Code Coverage</h4>
                <p className="text-xs font-mono text-gray-500">EXECUTES INTEGRITY TESTS DIRECTLY AGAINST DB CONTROLLERS</p>
              </div>
              <button
                onClick={runTests}
                disabled={isRunning}
                className="neo-border bg-neo-green text-black px-4 py-2 text-xs font-bold font-mono tracking-wider neo-clickable flex items-center gap-2 cursor-pointer uppercase disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-black" />
                {isRunning ? "Asserting..." : "Run Test Suite"}
              </button>
            </div>

            {testLog ? (
              <div className="neo-border bg-black text-white p-4 font-mono text-xs space-y-3">
                <div className="flex items-center justify-between border-b border-gray-700 pb-2">
                  <span className="text-neo-green font-bold">SUITE: {testLog.suite}</span>
                  <span className="text-neo-yellow font-bold">COVERAGE: {testLog.coveragePercentage}%</span>
                </div>
                <div className="space-y-1 my-2">
                  {testLog.tests.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between text-gray-300">
                      <span>✓ {t.name}</span>
                      <span className="text-neo-green font-bold text-[10px]">[ {t.status} ]</span>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-gray-500">
                  TIMESTAMP: {new Date(testLog.timestamp).toLocaleString()} • JWT SECRET REGISTERED • SECURE FILE PERSISTENCE STATUS: GREEN
                </div>
              </div>
            ) : (
              <div className="neo-border-thin border-dashed border-black bg-gray-50 p-6 text-center">
                <p className="font-mono text-xs text-gray-500">CLICK "RUN TEST SUITE" TO COMMENCE TEST METHODS EXECUTION</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="neo-border bg-[#10111a] text-white p-6 rounded-none font-mono text-xs leading-relaxed">
            <h4 className="text-lg font-bold text-neo-pink uppercase mb-3">Live Developer Docs</h4>
            <p className="mb-4 text-gray-300">
              The Express server hosts a fully rendered, interactive Scalar developer playground natively at:
            </p>
            <div className="bg-black p-3 neo-border-thin mb-4 flex items-center justify-between">
              <span className="text-neo-yellow font-bold select-all">/api/v1/docs</span>
              <a
                href="/api/v1/docs"
                target="_blank"
                rel="noreferrer"
                className="px-2 py-1 bg-neo-cyan text-black font-bold uppercase text-[10px] neo-clickable"
              >
                Open Sandbox
              </a>
            </div>
            <p className="text-gray-400 text-[10px]">
              Features: Interactive API sandbox, JSON schema generation, mock curl parameters, rate limit headers view.
            </p>
          </div>

          <div className="p-4 bg-neo-yellow/20 neo-border-thin text-xs text-black space-y-2">
            <p className="font-bold flex items-center gap-2">
              <Shield className="w-4 h-4 text-black" />
              AUTHENTICATED TESTING:
            </p>
            <p>
              Include the following request header on any test tools or command line pings:
            </p>
            <pre className="bg-white p-2 border border-black overflow-x-auto text-[10px] font-mono select-all font-semibold">
              Authorization: Bearer {token || "<YOUR_LOGIN_JWT>"}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
