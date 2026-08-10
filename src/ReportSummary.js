
import React from 'react';

const ReportSummary = ({ submissions, onUpload }) => {
  const calculateTotals = () => {
    const totalInputs = submissions.reduce((acc, sub) => acc + parseFloat(sub.totalInputs), 0);
    const zreadingTotal = submissions.reduce((acc, sub) => acc + parseFloat(sub.zreading), 0);
    const difference = zreadingTotal - totalInputs;
    return { difference };
  };

  const { difference } = calculateTotals();

  return (
    <div className="w-full lg:w-72 border-l border-slate-200 pl-4 flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-slate-800">Report Summary</h2>

      <div className="mb-6 p-4 bg-slate-50 rounded-lg shadow-inner">
        <div className="text-sm font-medium text-slate-600">Calculated Variance</div>
        <div id="difference" className={`text-xl font-bold mt-1 ${difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          Difference: {difference.toFixed(2)}
        </div>
        <div id="status"
             className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${Math.abs(difference) < 0.01 ? 'bg-green-100 text-green-800' : difference > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          Status: {Math.abs(difference) < 0.01 ? 'Balanced' : difference > 0 ? `Over (+${difference.toFixed(2)})` : `Short (${difference.toFixed(2)})`}
        </div>
      </div>

      <h3 className="text-lg font-semibold mb-2">📝 Unsynced Entries</h3>
      <div id="pendingList" className="flex-1 space-y-1 text-sm text-slate-700 mb-6 max-h-56 overflow-y-auto">
        {submissions.length === 0 ? (
          <p className="text-xs text-slate-400">No unsynced reports.</p>
        ) : (
          submissions.map((e, idx) => (
            <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-semibold text-slate-800">{e.cashier || 'Unknown'}</span>
              <span className="block text-xs text-slate-500">{e.date} on Counter {e.counter || '-'}</span>
            </div>
          ))
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-200 space-y-3">
        <button id="upload" type="button" onClick={onUpload}
                disabled={submissions.length === 0}
                className="w-full rounded-xl bg-purple-600 px-4 py-3 text-white font-semibold shadow-md hover:bg-purple-700 hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          ⬆ Upload to Google Sheets
        </button>
      </div>
    </div>
  );
};

export default ReportSummary;
