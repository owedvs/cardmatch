import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition, Listbox } from '@headlessui/react';
import { Plus, Edit2, Trash2, ChevronDown, Check } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import cardsData from '../data/cards.json';

const STATUSES = ['Applied', 'Pending', 'Approved', 'Denied'];

export default function ApplicationTracker() {
  const [applications, setApplications] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  // Form state
  const [cardName, setCardName] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [status, setStatus] = useState('Applied');
  const [dateApplied, setDateApplied] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Load applications from localStorage
  useEffect(() => {
    const apps = JSON.parse(localStorage.getItem('cardmatch_applications') || '[]');
    setApplications(apps);
  }, []);

  const saveApplications = (apps) => {
    localStorage.setItem('cardmatch_applications', JSON.stringify(apps));
    setApplications(apps);
  };

  const openAddModal = () => {
    setEditingIndex(null);
    setCardName('');
    setSelectedCard(null);
    setStatus('Applied');
    setDateApplied(new Date().toISOString().split('T')[0]);
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (index) => {
    const app = applications[index];
    setEditingIndex(index);
    setCardName(app.cardName);
    setSelectedCard(cardsData.find((c) => c.name === app.cardName) || null);
    setStatus(app.status);
    setDateApplied(app.dateApplied);
    setNotes(app.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const finalCardName = selectedCard ? selectedCard.name : cardName;

    if (!finalCardName || !status || !dateApplied) {
      alert('Please fill in all required fields');
      return;
    }

    const newApp = {
      cardName: finalCardName,
      status,
      dateApplied,
      notes,
    };

    let updatedApps;
    if (editingIndex !== null) {
      updatedApps = [...applications];
      updatedApps[editingIndex] = newApp;
    } else {
      updatedApps = [...applications, newApp];
    }

    saveApplications(updatedApps);
    setIsModalOpen(false);
  };

  const handleDelete = (index) => {
    const updatedApps = applications.filter((_, i) => i !== index);
    saveApplications(updatedApps);
    setShowDeleteConfirm(null);
  };

  const handleStatusChange = (index, newStatus) => {
    const updatedApps = [...applications];
    updatedApps[index].status = newStatus;
    saveApplications(updatedApps);
  };

  const getStatusColor = (status) => {
    const colors = {
      Applied: 'bg-blue-100 text-blue-800 border-blue-200',
      Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Approved: 'bg-green-100 text-green-800 border-green-200',
      Denied: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const stats = {
    total: applications.length,
    applied: applications.filter((a) => a.status === 'Applied').length,
    pending: applications.filter((a) => a.status === 'Pending').length,
    approved: applications.filter((a) => a.status === 'Approved').length,
    denied: applications.filter((a) => a.status === 'Denied').length,
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-[#0F172A] mb-2">
              Application Tracker
            </h1>
            <p className="text-gray-600">
              Keep track of every card you've applied for
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="px-6 py-3 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors flex items-center gap-2 w-fit"
          >
            <Plus className="w-5 h-5" />
            Add Application
          </button>
        </div>

        {applications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h2 className="text-2xl font-bold text-[#0F172A] mb-2">
              No applications tracked yet
            </h2>
            <p className="text-gray-600 mb-6">
              Start tracking your credit card applications
            </p>
            <button
              onClick={openAddModal}
              className="px-6 py-3 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
            >
              Add Your First Application
            </button>
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-sm text-gray-600 mb-1">Total Applied</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-sm text-gray-600 mb-1">Applied</p>
                <p className="text-3xl font-bold text-blue-600">{stats.applied}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-sm text-gray-600 mb-1">Approved</p>
                <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <p className="text-sm text-gray-600 mb-1">Denied</p>
                <p className="text-3xl font-bold text-red-600">{stats.denied}</p>
              </div>
            </div>

            {/* Applications Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Card Name
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Date Applied
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Notes
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {applications.map((app, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-bold text-[#0F172A]">{app.cardName}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Listbox
                            value={app.status}
                            onChange={(newStatus) => handleStatusChange(index, newStatus)}
                          >
                            <div className="relative">
                              <Listbox.Button
                                className={`px-3 py-1 rounded-full text-sm font-medium border cursor-pointer hover:opacity-80 transition-opacity ${getStatusColor(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </Listbox.Button>
                              <Transition
                                as={Fragment}
                                leave="transition ease-in duration-100"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                              >
                                <Listbox.Options className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-32">
                                  {STATUSES.map((statusOption) => (
                                    <Listbox.Option
                                      key={statusOption}
                                      value={statusOption}
                                      className={({ active }) =>
                                        `cursor-pointer px-4 py-2 text-sm ${
                                          active ? 'bg-gray-100' : ''
                                        }`
                                      }
                                    >
                                      {statusOption}
                                    </Listbox.Option>
                                  ))}
                                </Listbox.Options>
                              </Transition>
                            </div>
                          </Listbox>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(app.dateApplied).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <div className="max-w-xs truncate" title={app.notes}>
                            {app.notes || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(index)}
                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(index)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Application Modal */}
      <Transition show={isModalOpen} as={Fragment}>
        <Dialog onClose={() => setIsModalOpen(false)} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30" />
          </Transition.Child>

          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
                <Dialog.Title className="text-2xl font-bold text-[#0F172A] mb-6">
                  {editingIndex !== null ? 'Edit Application' : 'Add Application'}
                </Dialog.Title>

                <div className="space-y-4">
                  {/* Card Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Card Name
                    </label>
                    <Listbox value={selectedCard} onChange={setSelectedCard}>
                      <div className="relative">
                        <Listbox.Button className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left bg-white focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none">
                          {selectedCard ? selectedCard.name : cardName || 'Select a card...'}
                        </Listbox.Button>
                        <Transition
                          as={Fragment}
                          leave="transition ease-in duration-100"
                          leaveFrom="opacity-100"
                          leaveTo="opacity-0"
                        >
                          <Listbox.Options className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                            {cardsData.map((card) => (
                              <Listbox.Option
                                key={card.id}
                                value={card}
                                className={({ active }) =>
                                  `cursor-pointer px-4 py-2 text-sm ${
                                    active ? 'bg-gray-100' : ''
                                  }`
                                }
                              >
                                {card.name}
                              </Listbox.Option>
                            ))}
                          </Listbox.Options>
                        </Transition>
                      </div>
                    </Listbox>
                    {!selectedCard && (
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="Or type a custom card name"
                        className="w-full mt-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none"
                      />
                    )}
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <Listbox value={status} onChange={setStatus}>
                      <div className="relative">
                        <Listbox.Button className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left bg-white focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none">
                          {status}
                        </Listbox.Button>
                        <Transition
                          as={Fragment}
                          leave="transition ease-in duration-100"
                          leaveFrom="opacity-100"
                          leaveTo="opacity-0"
                        >
                          <Listbox.Options className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                            {STATUSES.map((statusOption) => (
                              <Listbox.Option
                                key={statusOption}
                                value={statusOption}
                                className={({ active }) =>
                                  `cursor-pointer px-4 py-2 text-sm ${
                                    active ? 'bg-gray-100' : ''
                                  }`
                                }
                              >
                                {statusOption}
                              </Listbox.Option>
                            ))}
                          </Listbox.Options>
                        </Transition>
                      </div>
                    </Listbox>
                  </div>

                  {/* Date Applied */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date Applied
                    </label>
                    <input
                      type="date"
                      value={dateApplied}
                      onChange={(e) => setDateApplied(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none"
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes (Optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Add any notes about this application..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleSave}
                    className="flex-1 px-6 py-2 bg-[#0F172A] text-white rounded-lg font-medium hover:bg-[#1e293b] transition-colors"
                  >
                    Save Application
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2 text-gray-600 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>

      {/* Delete Confirmation Modal */}
      <Transition show={showDeleteConfirm !== null} as={Fragment}>
        <Dialog onClose={() => setShowDeleteConfirm(null)} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30" />
          </Transition.Child>

          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-sm bg-white rounded-xl shadow-xl p-6">
                <Dialog.Title className="text-xl font-bold text-[#0F172A] mb-4">
                  Remove this application?
                </Dialog.Title>

                <p className="text-gray-600 mb-6">
                  This action cannot be undone.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleDelete(showDeleteConfirm)}
                    className="flex-1 px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                  >
                    Yes, Remove
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </DashboardLayout>
  );
}
