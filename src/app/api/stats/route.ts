import { NextResponse } from "next/server";
import os from "os";

export const dynamic = "force-dynamic";

type CpuSample = { idle: number; total: number };
let lastSample: CpuSample | null = null;

function sampleCpu(): CpuSample {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq;
  }
  return { idle, total };
}

function getCpuPercent(): number {
  const current = sampleCpu();
  if (!lastSample) {
    lastSample = current;
    // first call: return a quick estimate based on current times
    const idle = current.idle / current.total;
    return Math.round((1 - idle) * 100);
  }
  const idleDelta = current.idle - lastSample.idle;
  const totalDelta = current.total - lastSample.total;
  lastSample = current;
  if (totalDelta <= 0) return 0;
  const usage = (1 - idleDelta / totalDelta) * 100;
  return Math.min(100, Math.max(0, Math.round(usage)));
}

export async function GET() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  return NextResponse.json({
    cpu: getCpuPercent(),
    ram: {
      used: usedMem,
      total: totalMem,
      percent: Math.round((usedMem / totalMem) * 100),
    },
    platform: os.platform(),
    hostname: os.hostname(),
    uptime: os.uptime(),
  });
}
