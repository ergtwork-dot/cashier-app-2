
import React, { useState, useEffect } from 'react';

const CashierForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    counter: '',
    cashier: '',
    firstDeposit: '',
    secondDeposit: '',
    thirdDeposit: '',
    coins: '',
    debit: '',
    visa: '',
    cheque: '',
    giftCert: '',
    gcash: '',
    cod: '',
    senior: '',
    zreading: '',
  });
  const [cashierNames, setCashierNames] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });

  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwhCE27R4leXTAM238pXBuLxr8OF5rR1ZOfledqm9Ih3KlXKv_Ju_gYbgSDIyIeVy8e/exec";

  useEffect(() => {
    const fetchCashierNames = async () => {
      try {
        const response = await fetch(WEB_APP_URL);
        if (!response.ok) {
          throw new Error(`Failed to fetch names: ${response.status} ${response.statusText}`);
        }
        const names = await response.json();
        if (Array.isArray(names) && names.length > 0) {
          setCashierNames(names);
          showMessage(`Loaded ${names.length} cashier names.`, "success");
        } else {
          showMessage("No cashier names found. Check the 'CASHIER NAME' sheet.", "error");
        }
      } catch (error) {
        showMessage(`Error: Failed to load cashier names. ${error.message}`, "error");
      }
    };
    fetchCashierNames();
  }, []);

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 4000);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleBlur = (e) => {
    const { id, value } = e.target;
    const parsedValue = parseFloat(value);
    if (!isNaN(parsedValue)) {
      setFormData({ ...formData, [id]: parsedValue.toFixed(2) });
    }
  };

  const handleSubmit = () => {
    const { date, counter, cashier, zreading } = formData;
    if (!date || !counter || !cashier || !zreading) {
      showMessage('Please fill in all required fields.', 'error');
      return;
    }

    const totalInputs =
      Object.entries(formData)
        .filter(([key]) => key !== 'date' && key !== 'counter' && key !== 'cashier' && key !== 'zreading')
        .reduce((acc, [, value]) => acc + (parseFloat(value) || 0), 0);

    const difference = (parseFloat(zreading) || 0) - totalInputs;

    const payload = {
      ...formData,
      totalInputs: totalInputs.toFixed(2),
      difference: difference.toFixed(2),
      timestamp: new Date().toISOString(),
    };

    onSave(payload);
    showMessage(`Report saved locally for Counter ${counter} (${cashier})`, 'success');
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      counter: '',
      cashier: '',
      firstDeposit: '',
      secondDeposit: '',
      thirdDeposit: '',
      coins: '',
      debit: '',
      visa: '',
      cheque: '',
      giftCert: '',
      gcash: '',
      cod: '',
      senior: '',
      zreading: '',
    });
  };

  return (
    <form id="cashForm" className="grid gap-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">Date</span>
          <input id="date" type="date" required value={formData.date} onChange={handleChange}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block relative">
          <span className="text-sm text-slate-600">Counter</span>
          <select id="counter" required value={formData.counter} onChange={handleChange}
                  className="mt-1 block w-full rounded-lg border border-slate-300 p-3 focus:ring-2 focus:ring-primary/30 outline-none appearance-none cursor-pointer bg-white">
            <option value="" disabled>Counter #</option>
            {[...Array(10)].map((_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 mt-3 pointer-events-none text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
          </span>
        </label>
        <label className="block">
          <span className="text-sm text-slate-600">Cashier</span>
          <input id="cashier" type="text" required placeholder="Enter or select cashier name" list="cashierNamesList" value={formData.cashier} onChange={handleChange}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 focus:ring-2 focus:ring-primary/30 outline-none" />
          <datalist id="cashierNamesList">
            {cashierNames.map((name, index) => (
              <option key={index} value={name} />
            ))}
          </datalist>
        </label>
      </div>

      {/* Input fields */}
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">First Deposit</span>
          <input id="firstDeposit" type="number" step="0.01" placeholder="0.00" value={formData.firstDeposit} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">Second Deposit</span>
          <input id="secondDeposit" type="number" step="0.01" placeholder="0.00" value={formData.secondDeposit} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">Third Deposit</span>
          <input id="thirdDeposit" type="number" step="0.01" placeholder="0.00" value={formData.thirdDeposit} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">Coins</span>
          <input id="coins" type="number" step="0.01" placeholder="0.00" value={formData.coins} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">Debit</span>
          <input id="debit" type="number" step="0.01" placeholder="0.00" value={formData.debit} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">Visa</span>
          <input id="visa" type="number" step="0.01" placeholder="0.00" value={formData.visa} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">Cheque</span>
          <input id="cheque" type="number" step="0.01" placeholder="0.00" value={formData.cheque} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">Gift Certificate</span>
          <input id="giftCert" type="number" step="0.01" placeholder="0.00" value={formData.giftCert} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-600">GCash</span>
          <input id="gcash" type="number" step="0.01" placeholder="0.00" value={formData.gcash} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">COD</span>
          <input id="cod" type="number" step="0.01" placeholder="0.00" value={formData.cod} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t pt-4 mt-2">
        <label className="block">
          <span className="text-sm text-slate-600">Senior Discount</span>
          <input id="senior" type="number" step="0.01" placeholder="0.00" value={formData.senior} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-mono focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">Z-Reading (Counter Total)</span>
          <input id="zreading" type="number" step="0.01" placeholder="0.00" required value={formData.zreading} onChange={handleChange} onBlur={handleBlur}
                 className="mt-1 block w-full rounded-lg border border-slate-300 p-3 text-right font-bold text-lg bg-yellow-50 focus:ring-2 focus:ring-primary/30 outline-none" />
        </label>
      </div>

      <div id="messageBox" className={`mt-4 h-6 text-sm font-semibold ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
        {message.text}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-200 space-y-3">
        <button id="submit" type="button" onClick={handleSubmit}
                className="w-full bg-primary text-white rounded-xl px-6 py-3 font-semibold shadow-md hover:shadow-lg hover:bg-blue-700 active:scale-[0.98] transition-all duration-150 ease-in-out">
          💾 Save Local Report
        </button>
      </div>
    </form>
  );
};

export default CashierForm;
