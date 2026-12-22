import React, { useState } from 'react';
import { Calculator, Check, RefreshCw, ArrowRight } from 'lucide-react';

interface InteractiveToolProps {
  toolType: 'linear-eq'| 'system-eq'| 'ratio'| 'percent'| 'variation'| 'stats-basic'| 'stats-measures';
}

export const InteractiveTools: React.FC<InteractiveToolProps> = ({ toolType }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden transition-colors">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-6">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
          <Calculator className="w-4 h-4"/>
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">
            เครื่องมือฝึกคิดคำนวณและจำลองผลลัพธ์ (Interactive Lab)
          </h3>
          <p className="text-xs text-slate-500">
            ทดลองเปลี่ยนค่าตัวเลขเพื่อสังเกตขั้นตอนวิธีทำและการเปลี่ยนแปลงทางคณิตศาสตร์
          </p>
        </div>
      </div>

      {toolType === 'linear-eq'&& <LinearEquationTool />}
      {toolType === 'system-eq'&& <SystemEquationTool />}
      {toolType === 'ratio'&& <RatioTool />}
      {toolType === 'percent'&& <PercentageTool />}
      {toolType === 'variation'&& <VariationTool />}
      {toolType === 'stats-basic'&& <StatsBasicTool />}
      {toolType === 'stats-measures'&& <StatsMeasuresTool />}
    </div>
  );
};

// 1. Tool for Linear Equation: ax + b = c
const LinearEquationTool: React.FC = () => {
  const [a, setA] = useState<number>(3);
  const [b, setB] = useState<number>(-7);
  const [c, setC] = useState<number>(14);

  const step1Result = c - b;
  const xResult = a !== 0 ? (step1Result / a) : null;
  const isInteger = xResult !== null && Number.isInteger(xResult);

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          กำหนดค่าสัมประสิทธิ์สำหรับสมการ: <span className="text-indigo-600 font-mono font-bold">ax + b = c</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า a (หน้าตัวแปร x)</label>
            <input
              type="number"
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า b (ค่าคงตัวข้างซ้าย)</label>
            <input
              type="number"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า c (ค่าคงตัวข้างขวา)</label>
            <input
              type="number"
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Visual Equation Card */}
      <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl text-center">
        <span className="text-xs text-indigo-700 font-medium block mb-1">สมการปัจจุบัน</span>
        <div className="text-2xl font-bold font-mono text-indigo-950">
          {a}x {b >= 0 ? `+ ${b}`: `- ${Math.abs(b)}`} = {c}
        </div>
      </div>

      {/* Step by step solution */}
      <div className="bg-slate-900 text-slate-100 p-5 rounded-xl font-mono text-sm space-y-3 shadow-inner">
        <div className="text-xs font-sans text-indigo-300 font-semibold border-b border-slate-800 pb-2">
          ขั้นตอนการแก้สมการทีละขั้น (Step-by-Step Breakdown)
        </div>

        {a === 0 ? (
          <div className="text-red-400 py-2">
            ⚠️ ค่าสัมประสิทธิ์ a ต้องไม่เท่ากับ 0 จึงจะเป็นสมการเชิงเส้นตัวแปรเดียว
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <span className="text-slate-500">ขั้นที่ 1:</span>
              <span>
                ย้าย {b >= 0 ? `+${b}`: b} ไปอีกข้าง (เปลี่ยนเครื่องหมาย):{''}
                <span className="text-amber-300">{a}x = {c} - ({b})</span>
                {'→ '}
                <span className="text-emerald-400">{a}x = {step1Result}</span>
              </span>
            </div>

            <div className="flex items-start gap-2">
              <span className="text-slate-500">ขั้นที่ 2:</span>
              <span>
                นำ {a} ไปหารทั้งสองข้างเพื่อหาค่า x:{''}
                <span className="text-cyan-300">x = {step1Result} / {a}</span>
              </span>
            </div>

            <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-emerald-300 font-bold text-base mt-2 flex items-center justify-between">
              <span>คำตอบของสมการ:</span>
              <span>
                x = {xResult !== null ? (isInteger ? xResult : xResult.toFixed(3)) : 'ไม่มีคำตอบ'}
              </span>
            </div>

            <div className="text-xs text-slate-400 pt-1 font-sans">
              ✓ ตรวจคำตอบ: แทน x ใน {a}({xResult !== null ? (isInteger ? xResult : xResult.toFixed(2)) : 0}) + ({b}) = {c} (สมการเป็นจริง)
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 2. Tool for Systems of 2-Variable Equations: a1 x + b1 y = c1 AND a2 x + b2 y = c2
const SystemEquationTool: React.FC = () => {
  const [a1, setA1] = useState(1);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(10);

  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(4);

  // Determinant
  const det = a1 * b2 - a2 * b1;
  const detX = c1 * b2 - c2 * b1;
  const detY = a1 * c2 - a2 * c1;

  const hasUnique = det !== 0;
  const x = hasUnique ? detX / det : null;
  const y = hasUnique ? detY / det : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Equation 1 */}
        <div className="p-4 bg-violet-50/70 border border-violet-200 rounded-xl space-y-2">
          <div className="text-xs font-bold text-violet-800 uppercase">สมการที่ (1): a₁x + b₁y = c₁</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-slate-600 block">a₁ (หน้า x)</label>
              <input
                type="number"
                value={a1}
                onChange={(e) => setA1(Number(e.target.value))}
                className="w-full bg-white border border-violet-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600 block">b₁ (หน้า y)</label>
              <input
                type="number"
                value={b1}
                onChange={(e) => setB1(Number(e.target.value))}
                className="w-full bg-white border border-violet-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600 block">c₁ (ค่าคงที่)</label>
              <input
                type="number"
                value={c1}
                onChange={(e) => setC1(Number(e.target.value))}
                className="w-full bg-white border border-violet-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
          </div>
          <div className="text-sm font-mono font-bold text-violet-900 pt-1">
            (1) : {a1}x {b1 >= 0 ? `+ ${b1}`: `- ${Math.abs(b1)}`}y = {c1}
          </div>
        </div>

        {/* Equation 2 */}
        <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
          <div className="text-xs font-bold text-purple-800 uppercase">สมการที่ (2): a₂x + b₂y = c₂</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-slate-600 block">a₂ (หน้า x)</label>
              <input
                type="number"
                value={a2}
                onChange={(e) => setA2(Number(e.target.value))}
                className="w-full bg-white border border-purple-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600 block">b₂ (หน้า y)</label>
              <input
                type="number"
                value={b2}
                onChange={(e) => setB2(Number(e.target.value))}
                className="w-full bg-white border border-purple-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600 block">c₂ (ค่าคงที่)</label>
              <input
                type="number"
                value={c2}
                onChange={(e) => setC2(Number(e.target.value))}
                className="w-full bg-white border border-purple-300 text-slate-900 rounded p-1.5 text-sm font-mono"
              />
            </div>
          </div>
          <div className="text-sm font-mono font-bold text-purple-900 pt-1">
            (2) : {a2}x {b2 >= 0 ? `+ ${b2}`: `- ${Math.abs(b2)}`}y = {c2}
          </div>
        </div>
      </div>

      {/* Solution result */}
      <div className="bg-slate-900 text-slate-100 p-5 rounded-xl font-mono text-sm space-y-3">
        <div className="text-xs font-sans text-purple-300 font-semibold border-b border-slate-800 pb-2 flex justify-between items-center">
          <span>วิเคราะห์ผลลัพธ์ของระบบสมการ</span>
          <span>ดีเทอร์มิแนนต์ Δ = {det}</span>
        </div>

        {hasUnique ? (
          <div className="space-y-2">
            <div className="text-slate-300 text-xs">
              ระบบสมการนี้มี <span className="text-emerald-400 font-bold">1 คำตอบเดียว</span> (กราฟตัดกัน 1 จุด)
            </div>
            <div className="p-3 bg-purple-950/60 border border-purple-500/40 rounded-lg text-purple-200 font-bold text-base flex items-center justify-around">
              <div>x = {Number.isInteger(x) ? x : x?.toFixed(2)}</div>
              <div className="text-slate-500">|</div>
              <div>y = {Number.isInteger(y) ? y : y?.toFixed(2)}</div>
              <div className="text-slate-500">|</div>
              <div className="text-emerald-300">
                (x, y) = ({Number.isInteger(x) ? x : x?.toFixed(2)}, {Number.isInteger(y) ? y : y?.toFixed(2)})
              </div>
            </div>
          </div>
        ) : detX === 0 && detY === 0 ? (
          <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-lg text-amber-300">
            เส้นตรงทั้งสองเส้นทับกันสนิท (ระบบสมการมีคำตอบมากมายนับไม่ถ้วน)
          </div>
        ) : (
          <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-lg text-red-300">
            เส้นตรงทั้งสองเส้นขนานกัน (ระบบสมการไม่มีคำตอบ)
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Tool for Ratio & Proportion: a/b = c/x or simplifying
const RatioTool: React.FC = () => {
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const [c, setC] = useState(21);

  // Solve a/b = c/x  => x = (b * c) / a
  const x = a !== 0 ? (b * c) / a : null;

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-2">
          คำนวณหาค่าที่หายไปในสัดส่วน: <span className="font-mono font-bold">a / b = c / x</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า a</label>
            <input
              type="number"
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า b</label>
            <input
              type="number"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ค่า c</label>
            <input
              type="number"
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 py-4 bg-slate-100 rounded-xl font-mono text-xl font-bold text-slate-800">
        <span>{a} : {b}</span>
        <span className="text-indigo-600">=</span>
        <span>{c} : <span className="text-emerald-600 underline">{x !== null ? (Number.isInteger(x) ? x : x.toFixed(2)) : '?'}</span></span>
      </div>

      <div className="bg-slate-900 text-slate-100 p-5 rounded-xl font-mono text-sm space-y-2">
        <div className="text-xs font-sans text-emerald-400 font-semibold border-b border-slate-800 pb-2">
          วิธีทำด้วยการคูณไขว้ (Cross-Multiplication)
        </div>
        <div>{a} × x = {b} × {c}</div>
        <div>{a}x = {b * c}</div>
        <div className="text-emerald-400 font-bold text-base">
          x = {b * c} / {a} = {x !== null ? (Number.isInteger(x) ? x : x.toFixed(3)) : 'หาค่าไม่ได้'}
        </div>
      </div>
    </div>
  );
};

// 4. Tool for Percentage & Commercial Calculation
const PercentageTool: React.FC = () => {
  const [cost, setCost] = useState(1200);
  const [percent, setPercent] = useState(25);
  const [type, setType] = useState<'profit'| 'discount'>('profit');

  const diffAmount = (cost * percent) / 100;
  const finalPrice = type === 'profit'? cost + diffAmount : cost - diffAmount;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {type === 'profit'? 'ราคาทุน (บาท)': 'ราคาป้าย (บาท)'}
          </label>
          <input
            type="number"
            value={cost}
            onChange={(e) => setCost(Number(e.target.value))}
            className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">ประเภทการคิด</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'profit'| 'discount')}
            className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm"
          >
            <option value="profit">คิดกำไร (%)</option>
            <option value="discount">คิดส่วนลด (%)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">อัตราร้อยละ (%)</label>
          <input
            type="number"
            value={percent}
            onChange={(e) => setPercent(Number(e.target.value))}
            className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-xs text-slate-500 block">จำนวนเงินตั้งต้น</span>
          <span className="text-xl font-bold font-mono text-slate-800">{cost.toLocaleString()} ฿</span>
        </div>
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <span className="text-xs text-amber-700 block">
            {type === 'profit'? `กำไร ${percent}%`: `ส่วนลด ${percent}%`}
          </span>
          <span className="text-xl font-bold font-mono text-amber-700">
            {diffAmount.toLocaleString()} ฿
          </span>
        </div>
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <span className="text-xs text-emerald-700 block">ราคาขายสุทธิ</span>
          <span className="text-xl font-bold font-mono text-emerald-800">
            {finalPrice.toLocaleString()} ฿
          </span>
        </div>
      </div>
    </div>
  );
};

// 5. Tool for Variation: Direct (y = kx) & Inverse (y = k/x)
const VariationTool: React.FC = () => {
  const [variationType, setVariationType] = useState<'direct'| 'inverse'>('direct');
  const [k, setK] = useState(4);
  const [x, setX] = useState(6);

  const y = variationType === 'direct'? k * x : x !== 0 ? k / x : 0;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setVariationType('direct')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
            variationType === 'direct'
              ? 'bg-rose-600 text-white border-rose-600 shadow'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          การแปรผันตรง: y = kx
        </button>
        <button
          type="button"
          onClick={() => setVariationType('inverse')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
            variationType === 'inverse'
              ? 'bg-rose-600 text-white border-rose-600 shadow'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          การแปรผกผัน: y = k / x
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            ค่าคงตัวของการแปรผัน (k) = {k}
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            ค่าของตัวแปร x = {x}
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={x}
            onChange={(e) => setX(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
        </div>
      </div>

      <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-1">
        <div className="text-xs font-semibold text-rose-800">
          สมการ: {variationType === 'direct'? `y = ${k}x`: `y = ${k} / x`}
        </div>
        <div className="text-2xl font-bold font-mono text-rose-900">
          y = {Number.isInteger(y) ? y : y.toFixed(2)}
        </div>
        <div className="text-xs text-rose-700">
          เมื่อ x = {x}, y จะมีค่าเท่ากับ {Number.isInteger(y) ? y : y.toFixed(2)}
        </div>
      </div>
    </div>
  );
};

// 6. Tool for Basic Statistics: Frequency Table Generator
const StatsBasicTool: React.FC = () => {
  const [dataInput, setDataInput] = useState('7, 8, 5, 8, 9, 7, 7, 6, 8, 10, 7, 9');

  const numbers = dataInput
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => !isNaN(n));

  const frequencies: Record<number, number> = {};
  numbers.forEach((num) => {
    frequencies[num] = (frequencies[num] || 0) + 1;
  });

  const sortedKeys = Object.keys(frequencies)
    .map(Number)
    .sort((a, b) => a - b);

  let cumulative = 0;

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          ใส่ชุดตัวเลข (คั่นด้วยเครื่องหมายจุลภาค ,)
        </label>
        <input
          type="text"
          value={dataInput}
          onChange={(e) => setDataInput(e.target.value)}
          placeholder="เช่น 7, 8, 5, 8, 9, 7..."
          className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
        />
        <span className="text-[11px] text-slate-500">จำนวนข้อมูลทั้งหมด: {numbers.length} จำนวน</span>
      </div>

      {sortedKeys.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-cyan-100 text-cyan-900 font-semibold uppercase">
              <tr>
                <th className="p-2 border-b border-slate-200">ข้อมูล (x)</th>
                <th className="p-2 border-b border-slate-200">ความถี่ (Frequency : f)</th>
                <th className="p-2 border-b border-slate-200">ความถี่สะสม (Cumulative : F)</th>
                <th className="p-2 border-b border-slate-200">ความถี่สัมพัทธ์ (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sortedKeys.map((key) => {
                const count = frequencies[key];
                cumulative += count;
                const percent = ((count / numbers.length) * 100).toFixed(1);
                return (
                  <tr key={key} className="hover:bg-slate-50 font-mono">
                    <td className="p-2 font-bold text-slate-800">{key}</td>
                    <td className="p-2 text-indigo-600 font-bold">{count}</td>
                    <td className="p-2 text-slate-600">{cumulative}</td>
                    <td className="p-2 text-emerald-600">{percent}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// 7. Tool for Statistical Measures: Mean, Median, Mode, Range, SD
const StatsMeasuresTool: React.FC = () => {
  const [dataInput, setDataInput] = useState('4, 8, 6, 10, 12, 8, 14, 18');

  const numbers = dataInput
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => !isNaN(n));

  const count = numbers.length;
  const sorted = [...numbers].sort((a, b) => a - b);
  const sum = numbers.reduce((acc, curr) => acc + curr, 0);
  const mean = count > 0 ? sum / count : 0;

  // Median
  let median = 0;
  if (count > 0) {
    if (count % 2 === 1) {
      median = sorted[Math.floor(count / 2)];
    } else {
      median = (sorted[count / 2 - 1] + sorted[count / 2]) / 2;
    }
  }

  // Mode
  const frequencyMap: Record<number, number> = {};
  let maxFreq = 0;
  numbers.forEach((n) => {
    frequencyMap[n] = (frequencyMap[n] || 0) + 1;
    if (frequencyMap[n] > maxFreq) maxFreq = frequencyMap[n];
  });
  const modes = Object.keys(frequencyMap)
    .filter((k) => frequencyMap[Number(k)] === maxFreq && maxFreq > 1)
    .map(Number);

  // Range & SD
  const min = count > 0 ? sorted[0] : 0;
  const max = count > 0 ? sorted[count - 1] : 0;
  const range = max - min;
  const variance = count > 1 ? numbers.reduce((acc, curr) => acc + Math.pow(curr - mean, 2), 0) / (count - 1) : 0;
  const sd = Math.sqrt(variance);

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          ใส่ชุดตัวเลขเพื่อคำนวณค่าสถิติ (คั่นด้วยเครื่องหมายจุลภาค ,)
        </label>
        <input
          type="text"
          value={dataInput}
          onChange={(e) => setDataInput(e.target.value)}
          className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg p-2 text-sm font-mono"
        />
        <div className="text-[11px] text-slate-500 mt-1">
          เรียงข้อมูลจากน้อยไปมาก: {sorted.join(', ')} (ทั้งหมด N = {count} ตัว)
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-center">
          <span className="text-xs text-indigo-700 font-semibold block">ค่าเฉลี่ยเลขคณิต (Mean : x̄)</span>
          <span className="text-lg font-bold font-mono text-indigo-900">{mean.toFixed(2)}</span>
        </div>
        <div className="p-3 bg-violet-50 border border-violet-200 rounded-xl text-center">
          <span className="text-xs text-violet-700 font-semibold block">มัธยฐาน (Median : Med)</span>
          <span className="text-lg font-bold font-mono text-violet-900">{median}</span>
        </div>
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
          <span className="text-xs text-emerald-700 font-semibold block">ฐานนิยม (Mode : Mo)</span>
          <span className="text-lg font-bold font-mono text-emerald-900">
            {modes.length > 0 ? modes.join(', ') : 'ไม่มีฐานนิยม'}
          </span>
        </div>
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
          <span className="text-xs text-amber-700 font-semibold block">พิสัย (Range)</span>
          <span className="text-lg font-bold font-mono text-amber-900">{range}</span>
        </div>
      </div>

      <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-xs flex justify-between items-center">
        <span>ส่วนเบี่ยงเบนมาตรฐาน (Standard Deviation : SD)</span>
        <span className="text-emerald-400 font-bold text-sm">SD = {sd.toFixed(3)}</span>
      </div>
    </div>
  );
};
