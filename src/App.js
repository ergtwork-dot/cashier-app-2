import React, { useState, useEffect } from 'react';
import './index.css';
import CashierForm from './CashierForm';
import ReportSummary from './ReportSummary';
import UploadProgress from './UploadProgress';
import Modal from './Modal';

function App() {
  const [submissions, setSubmissions] = useState([]);
  const [showUploadProgress, setShowUploadProgress] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    buttonText: 'OK',
    onConfirm: null,
  });

  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwhCE27R4leXTAM238pXBuLxr8OF5rR1ZOfledqm9Ih3KlXKv_Ju_gYbgSDIyIeVy8e/exec";
  const STORAGE_KEY = "cashForm_submissions";

  useEffect(() => {
    const localSubmissions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setSubmissions(localSubmissions);
  }, []);

  const handleSave = (payload) => {
    const newSubmissions = [...submissions, payload];
    setSubmissions(newSubmissions);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSubmissions));
  };

  const handleUpload = async () => {
    if (submissions.length === 0) {
      setModal({
        isOpen: true,
        title: 'No Data',
        message: 'There are no unsynced entries to upload.',
        buttonText: 'OK',
      });
      return;
    }

    setShowUploadProgress(true);
    setUploadProgress(25);
    setUploadStatus('Connecting to Google Sheets...');

    try {
      const response = await fetch(WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissions),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      if (result.result !== 'success') {
        throw new Error("Server reported an issue with the data.");
      }

      setUploadProgress(100);
      setUploadStatus('Upload complete!');

      localStorage.removeItem(STORAGE_KEY);
      setSubmissions([]);

      setTimeout(() => {
        setShowUploadProgress(false);
        setModal({
          isOpen: true,
          title: 'Success',
          message: `Successfully uploaded ${submissions.length} records!`,
          buttonText: 'OK',
        });
      }, 1200);
    } catch (err) {
      setShowUploadProgress(false);
      setModal({
        isOpen: true,
        title: 'Upload Failed',
        message: `Could not upload data. Your unsynced entries have been kept safe. Please check your internet connection and try again. Error: ${err.message}`,
        buttonText: 'Close',
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-start justify-center p-6">
      <main className="w-full max-w-6xl bg-white rounded-2xl shadow-xl p-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-slate-800 mb-6 border-b pb-2">End-of-Day Cash Report</h1>
          <CashierForm onSave={handleSave} />
        </div>
        <ReportSummary submissions={submissions} onUpload={handleUpload} />
      </main>
      {showUploadProgress && (
        <UploadProgress progress={uploadProgress} status={uploadStatus} />
      )}
      {modal.isOpen && (
        <Modal
          title={modal.title}
          message={modal.message}
          buttonText={modal.buttonText}
          onClose={() => setModal({ ...modal, isOpen: false })}
          onConfirm={modal.onConfirm}
        />
      )}
    </div>
  );
}

export default App;