import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Building2, MapPin, PackageOpen, CircleDollarSign, ArrowLeft, Check, X, Percent } from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import MockPaymentModal from "../../components/MockPaymentModal";

const COMMON_ITEMS = ["Food", "Clothes", "Medicines", "Books", "Stationery", "Blankets", "Toys"];

const NGODetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ngo, setNgo] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Donation State
  const [donateMode, setDonateMode] = useState(null); // 'money' or 'item'
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [amount, setAmount] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [description, setDescription] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Matching System State
  const [donorItems, setDonorItems] = useState([]);
  const [customItem, setCustomItem] = useState("");

  useEffect(() => {
    const fetchNGOData = async () => {
      try {
        const [ngoRes, needsRes] = await Promise.all([
          api.get(`/ngo/${id}`),
          api.get(`/ngo/${id}/needs`)
        ]);
        setNgo(ngoRes.data);
        setNeeds(needsRes.data);
      } catch (error) {
        console.error("Error fetching NGO details:", error);
        toast.error("Failed to load NGO details.");
      } finally {
        setLoading(false);
      }
    };
    fetchNGOData();
  }, [id]);

  const toggleDonorItem = (item) => {
    setDonorItems(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const handleAddCustomItem = (e) => {
    e.preventDefault();
    if (customItem.trim() && !donorItems.includes(customItem.trim())) {
      setDonorItems([...donorItems, customItem.trim()]);
      setCustomItem("");
    }
  };

  // Match Calculation
  const getMatchData = () => {
    if (needs.length === 0) return { matchPercent: 0, matchedNeeds: [], missingNeeds: [] };
    
    let matchedNeeds = [];
    let missingNeeds = [];
    
    needs.forEach(need => {
      const needText = `${need.need_title} ${need.description}`.toLowerCase();
      const isMatched = donorItems.some(item => needText.includes(item.toLowerCase()));
      if (isMatched) {
        matchedNeeds.push(need);
      } else {
        missingNeeds.push(need);
      }
    });

    const matchPercent = Math.round((matchedNeeds.length / needs.length) * 100);
    return { matchPercent, matchedNeeds, missingNeeds };
  };

  const { matchPercent, matchedNeeds, missingNeeds } = getMatchData();

  const handleDonateMoneyClick = (e) => {
    e.preventDefault();
    if (!user || user.role !== 'donor') {
      toast.error("Please log in as a donor to donate.");
      return;
    }
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    setShowPaymentModal(true);
  };

  const processMockPayment = async (mockResponse) => {
    try {
      const orderRes = await api.post("/payment/create-order", {
        amount: Number(amount),
      });
      const order = orderRes.data;


      setIsVerifying(true);
      await api.post("/payment/verify", {
        razorpay_payment_id: mockResponse.razorpay_payment_id,
        razorpay_order_id: order.id,
        razorpay_signature: mockResponse.razorpay_signature,
        amount: Number(amount),
        ngo_id: id,
      });
      setIsVerifying(false);

      toast.success("Payment successful! Thank you for your donation.");
      setDonateMode(null);
      setAmount("");
      // No longer auto-closing modal here, MockPaymentModal handles its own view
    } catch (error) {
      console.error(error);
      setIsVerifying(false);
      toast.error("Payment verification failed.");
      setShowPaymentModal(false);
    }
  };

  const handleDonateItem = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'donor') {
      toast.error("Please log in as a donor to donate items.");
      return;
    }

    try {
      await api.post("/donations/item", {
        ngo_id: id,
        item_name: itemName,
        quantity: Number(quantity),
        description: description,
      });
      toast.success(`Successfully donated ${quantity}x ${itemName}!`);
      setDonateMode(null);
      setItemName("");
      setQuantity(1);
      setDescription("");
      setSelectedNeed(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Item donation failed");
    }
  };

  const openDonateItem = (need = null) => {
    setDonateMode('item');
    if (need) {
      setSelectedNeed(need);
      setItemName(need.need_title);
    } else {
      setSelectedNeed(null);
      setItemName("");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 min-h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!ngo) {
    return (
      <div className="text-center py-20 min-h-[calc(100vh-4rem)]">
        <h2 className="text-2xl font-bold text-slate-800">NGO Not Found</h2>
        <button onClick={() => navigate('/ngos')} className="mt-4 text-indigo-600 hover:underline">
          Return to NGO List
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <button 
          onClick={() => navigate('/ngos')}
          className="flex items-center text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to NGOs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <div className="flex items-center space-x-4 mb-6">
                <div className="h-16 w-16 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-indigo-600" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-800">{ngo.ngo_name}</h1>
                  <div className="flex items-center text-slate-500 mt-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{ngo.location || "Location not specified"}</span>
                  </div>
                </div>
              </div>
              
              <h3 className="font-bold text-slate-800 mb-2">About the Organization</h3>
              <p className="text-slate-600 leading-relaxed font-normal mb-8">
                {ngo.description || "No description provided."}
              </p>

              <div className="flex space-x-4 border-t border-slate-100 pt-6">
                <button 
                  onClick={() => setDonateMode("money")}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-medium shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2"
                >
                  <CircleDollarSign className="h-5 w-5" />
                  <span>Donate Money</span>
                </button>
                <button 
                  onClick={() => openDonateItem()}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2"
                >
                  <PackageOpen className="h-5 w-5" />
                  <span>Donate Items</span>
                </button>
              </div>
            </div>

            {/* Smart Match System */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                 <Percent className="h-6 w-6 text-indigo-500" /> Smart Match System
              </h2>
              <p className="text-slate-500 mb-6 border-b border-slate-100 pb-4">
                Select items you have available to donate, and we'll compare them against what this NGO needs.
              </p>

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">What can you provide?</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {COMMON_ITEMS.map(item => (
                    <button
                      key={item}
                      onClick={() => toggleDonorItem(item)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        donorItems.includes(item) ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                  {donorItems.filter(i => !COMMON_ITEMS.includes(i)).map(item => (
                    <button
                      key={item}
                      onClick={() => toggleDonorItem(item)}
                      className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white shadow-md transition-all flex items-center gap-2"
                    >
                      {item} <X className="h-3 w-3" />
                    </button>
                  ))}
                </div>
                <form onSubmit={handleAddCustomItem} className="flex gap-2">
                   <input 
                     type="text" 
                     placeholder="Type an item and press Add (e.g., Laptops)" 
                     className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                     value={customItem}
                     onChange={(e) => setCustomItem(e.target.value)}
                   />
                   <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-700">Add</button>
                </form>
              </div>

              {needs.length > 0 ? (
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">Match Results</h3>
                      <p className="text-sm text-slate-500">Based on your available items</p>
                    </div>
                    <div className="text-center">
                      <div className={`text-3xl font-black ${matchPercent >= 75 ? 'text-emerald-500' : matchPercent > 0 ? 'text-amber-500' : 'text-slate-400'}`}>
                        {matchPercent}%
                      </div>
                      <div className={`text-xs font-bold uppercase ${matchPercent >= 75 ? 'text-emerald-600' : matchPercent > 0 ? 'text-amber-600' : 'text-slate-500'}`}>
                        {matchPercent >= 75 ? 'Good Match' : matchPercent > 0 ? 'Partial Match' : 'No Match'}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {matchedNeeds.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-1"><Check className="h-4 w-4" /> Matched Needs</h4>
                        <ul className="space-y-2">
                          {matchedNeeds.map(need => (
                            <li key={need.id} className="text-sm text-slate-700 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100/50">
                              <span className="font-semibold">{need.need_title}</span> - {need.description}
                              <button onClick={() => openDonateItem(need)} className="ml-2 text-indigo-600 hover:underline text-xs">Donate this</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {missingNeeds.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-rose-700 mb-2 flex items-center gap-1"><X className="h-4 w-4" /> Unfulfilled Needs (Suggestions)</h4>
                        <ul className="space-y-2">
                          {missingNeeds.map(need => (
                            <li key={need.id} className="text-sm text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
                              <span className="font-semibold">{need.need_title}</span> - {need.description}
                              <button onClick={() => openDonateItem(need)} className="ml-2 text-indigo-600 hover:underline text-xs">Donate anyway</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center text-slate-500">
                  This NGO hasn't posted specific needs. You can still make general donations!
                </div>
              )}
            </div>
            
            {/* Extended list of requirements */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">All Requirements</h2>
              {needs.length > 0 ? (
                <div className="space-y-4">
                  {needs.map((need) => (
                    <div key={need.id} className="p-5 border border-slate-100 rounded-2xl hover:border-indigo-100 bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-lg font-bold text-slate-800">{need.need_title}</h4>
                        <button 
                          onClick={() => openDonateItem(need)}
                          className="text-sm bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                        >
                          Fulfill Need
                        </button>
                      </div>
                      <p className="text-slate-600 text-sm">{need.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">This organization has not posted any specific requirements recently.</p>
              )}
            </div>
          </div>

          {/* Donation Form Sidebar */}
          <div className="lg:col-span-1">
            {donateMode ? (
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-indigo-100 sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center">
                    {donateMode === 'money' ? (
                      <><CircleDollarSign className="h-5 w-5 mr-2 text-emerald-600" /> Fund Transfer</>
                    ) : (
                      <><PackageOpen className="h-5 w-5 mr-2 text-indigo-600" /> Item Donation</>
                    )}
                  </h3>
                  <button onClick={() => setDonateMode(null)} className="text-slate-400 hover:text-rose-500 transition-colors text-xl leading-none">&times;</button>
                </div>

                {donateMode === 'money' ? (
                  <form onSubmit={handleDonateMoneyClick} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
                      <input
                        type="number"
                        min="1"
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="e.g. 1000"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all transform hover:-translate-y-0.5">
                      Process Payment securely
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleDonateItem} className="space-y-4">
                    {selectedNeed && (
                      <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 p-3 rounded-lg text-sm mb-4">
                        Fulfilling Need: <strong>{selectedNeed.need_title}</strong>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Item Name</label>
                      <input
                        type="text"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g. Blankets"
                        required
                        readOnly={!!selectedNeed}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Additional Details</label>
                      <textarea
                        rows="3"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Condition of items, drop-off preferences, etc."
                      />
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5 mt-2">
                      Pledge Items
                    </button>
                  </form>
                )}
              </div>
            ) : (
               <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-3xl p-8 border border-indigo-100 text-center h-full flex flex-col justify-center items-center">
                 <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-indigo-50">
                   <HeartIcon />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Make an Impact</h3>
                 <p className="text-slate-600 text-sm">Select 'Donate Money' or 'Donate Items' to help {ngo.ngo_name} continue their mission.</p>
               </div>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Mock Payment Modal */}
      <MockPaymentModal 
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={amount}
        ngoName={ngo.ngo_name}
        donorName={user?.name}
        onSuccess={processMockPayment}
        isVerifying={isVerifying}
      />
    </div>
  );
};

const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-indigo-500">
    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
  </svg>
);

export default NGODetails;
