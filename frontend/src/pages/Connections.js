import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Check, X, UserPlus, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Connections() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [acc, pend] = await Promise.all([
        api.getConnections('accepted'),
        api.getPendingConnections()
      ]);
      setAccepted(acc);
      setPending(pend);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAccept = async (connId) => {
    try {
      await api.acceptConnection(connId);
      toast.success('Connection accepted');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const handleDecline = async (connId) => {
    try {
      await api.declineConnection(connId);
      toast.success('Connection declined');
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="connections-page">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-normal text-[#2D2A26] tracking-tight mb-8 animate-fade-in" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
          Connections
        </h1>

        <Tabs defaultValue="accepted">
          <TabsList className="bg-[#F4EFE7] border border-[#EAE5DD] rounded-lg p-1 mb-8">
            <TabsTrigger value="accepted" data-testid="tab-accepted" className="rounded-md data-[state=active]:bg-[#FAF8F4] data-[state=active]:shadow-sm">
              Accepted ({accepted.length})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending" className="rounded-md data-[state=active]:bg-[#FAF8F4] data-[state=active]:shadow-sm">
              Pending ({pending.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="accepted">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : accepted.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
                <UserPlus className="w-8 h-8 text-[#8C8882] mx-auto mb-3" strokeWidth={1.5} />
                <p className="text-[#5C5852]">No connections yet. Discover and connect with others.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {accepted.map(conn => (
                  <div key={conn.connection_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow flex items-center justify-between hover:-translate-y-0.5 transition-all duration-200">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/match/${conn.other_user?.user_id}`)}>
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#EAE5DD]">
                        {conn.other_user?.picture ? (
                          <img src={conn.other_user.picture} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882]">
                            {conn.other_user?.display_name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#2D2A26]">{conn.other_user?.display_name}</p>
                        <p className="text-sm text-[#5C5852]">{conn.other_user?.sun_sign} {conn.other_user?.city && `· ${conn.other_user.city}`}</p>
                      </div>
                    </div>
                    <Button
                      data-testid={`msg-${conn.connection_id}`}
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/messages/${conn.connection_id}`)}
                      className="border-[#EAE5DD] rounded-lg gap-1"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.5} /> Message
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending">
            {pending.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-12 text-center prism-shadow">
                <p className="text-[#5C5852]">No pending requests.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map(conn => (
                  <div key={conn.connection_id} className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl p-5 prism-shadow flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#EAE5DD]">
                        {conn.other_user?.picture ? (
                          <img src={conn.other_user.picture} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-[#8C8882]">
                            {conn.other_user?.display_name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#2D2A26]">{conn.other_user?.display_name}</p>
                        {conn.message && <p className="text-sm text-[#5C5852] italic">"{conn.message}"</p>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        data-testid={`accept-${conn.connection_id}`}
                        size="sm"
                        onClick={() => handleAccept(conn.connection_id)}
                        className="bg-[#BFD8C1] text-[#2D2A26] hover:bg-[#BFD8C1]/80 rounded-lg gap-1"
                      >
                        <Check className="w-4 h-4" strokeWidth={1.5} /> Accept
                      </Button>
                      <Button
                        data-testid={`decline-${conn.connection_id}`}
                        size="sm"
                        variant="outline"
                        onClick={() => handleDecline(conn.connection_id)}
                        className="border-[#EAE5DD] rounded-lg gap-1"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
