import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent } from '../../components/Card';
import { Mail, Phone, Calendar, Clock, Trash2, CheckCircle } from 'lucide-react';
import { useInquiries } from '../../hooks/useFirebase';
import { db } from '../../firebase/firebase';
import { updateDoc, deleteDoc, doc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const Bookings = () => {
  const { data: bookings, loading } = useInquiries();
  const [filter, setFilter] = useState('new');

  const handleUpdateStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'new' ? 'read' : 'new';
    try {
      await updateDoc(doc(db, "inquiries", id), { status: newStatus });
      toast.success(`Marked as ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Permanently delete this inquiry?")) {
      try {
        await deleteDoc(doc(db, "inquiries", id));
        toast.success("Inquiry deleted");
      } catch (error) {
        toast.error("Failed to delete inquiry");
      }
    }
  };

  const filteredBookings = bookings.filter(b => filter === 'all' || b.status === filter);

  return (
    <>
      <SEO title="Bookings Vault | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Inquiry Vault</h1>
          <p className="text-gray-400">Manage incoming booking requests from clients</p>
        </div>
        <div className="flex gap-2 bg-[#111] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={() => setFilter('new')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === 'new' ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'}`}
          >
            New
          </button>
          <button 
            onClick={() => setFilter('read')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === 'read' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Read
          </button>
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === 'all' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            All
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Loading inquiries...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="text-gray-500 text-center py-12 border border-white/5 border-dashed rounded-xl">No inquiries found in this view.</div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const date = booking.timestamp?.toDate ? booking.timestamp.toDate().toLocaleDateString() : 'Recent';
            return (
              <Card key={booking.id} className={`bg-[#111] border-l-4 ${booking.status === 'new' ? 'border-l-accent border-y-white/5 border-r-white/5' : 'border-white/5'}`}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row justify-between lg:items-start gap-6">
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-bold text-white">{booking.name}</h3>
                        {booking.status === 'new' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent/20 text-accent">New</span>
                        )}
                      </div>
                      <div className="text-accent text-sm font-medium mb-3">{booking.shootType}</div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
                        <div className="flex items-center gap-1.5"><Phone size={14} /> {booking.phone}</div>
                        {booking.email && <div className="flex items-center gap-1.5"><Mail size={14} /> {booking.email}</div>}
                      </div>

                      <div className="bg-black/50 p-4 rounded-lg border border-white/5 text-gray-300 text-sm italic">
                        "{booking.message}"
                      </div>
                    </div>

                    <div className="flex flex-col lg:items-end gap-2 lg:border-l lg:border-white/10 lg:pl-6 min-w-[200px]">
                      <div className="flex items-center gap-2 text-white font-medium">
                        <Calendar size={16} className="text-accent" /> {booking.eventDate || 'TBD'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                        <Clock size={14} /> Received {date}
                      </div>
                      
                      <div className="flex gap-2 w-full lg:w-auto">
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, booking.status)}
                          className="flex-1 lg:flex-none px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={16} />
                          {booking.status === 'new' ? 'Mark Read' : 'Mark Unread'}
                        </button>
                        <button onClick={() => handleDelete(booking.id)} className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Bookings;
