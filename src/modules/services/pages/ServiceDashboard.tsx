import { useState, useEffect } from "react"
import {
  ShoppingBag,
  Box,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertCircle,
  Heart,
  ChevronDown
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts"

const salesData = [
  { name: "19 May", sales: 25000 },
  { name: "20 May", sales: 55000 },
  { name: "21 May", sales: 25000 },
  { name: "22 May", sales: 25000 },
  { name: "23 May", sales: 62000 },
  { name: "24 May", sales: 40000 },
  { name: "25 May", sales: 58000 },
]

const orderData = [
  { name: "Pending", value: 24, color: "#f97316" }, // orange-500
  { name: "Confirmed", value: 17, color: "#eab308" }, // yellow-500
  { name: "Assigned", value: 18, color: "#3b82f6" }, // blue-500
  { name: "In Progress", value: 32, color: "#a855f7" }, // purple-500
  { name: "Completed", value: 145, color: "#22c55e" }, // green-500
  { name: "Cancelled", value: 5, color: "#ef4444" }, // red-500
]

const recentOrders = [
  { id: "#1001", customer: "Amit Sharma", amount: "₹1,250", status: "Pending", date: "25 May, 10:30 AM" },
  { id: "#1000", customer: "Neha Verma", amount: "₹980", status: "Confirmed", date: "25 May, 09:15 AM" },
  { id: "#0999", customer: "Rahul Singh", amount: "₹1,540", status: "Assigned", date: "25 May, 08:45 AM" },
]

const notifications = [
  { text: "New service request #1001 received", time: "10:30 AM", type: "new" },
  { text: "Payment received for request #0998", time: "09:30 AM", type: "payment" },
  { text: "Your subscription will expire in 5 days", time: "Yesterday", type: "alert" },
  { text: "New review received for AC Repair", time: "22 May", type: "review" },
]

export function ServiceDashboard() {
  const [providerName, setProviderName] = useState("Service Provider");

  useEffect(() => {
    try {
      const serviceData = sessionStorage.getItem('service');
      if (serviceData) {
        const parsed = JSON.parse(serviceData);
        if (parsed.user_name) {
          setProviderName(parsed.user_name);
        } else if (parsed.owner_name) {
          setProviderName(parsed.owner_name);
        } else if (parsed.business_name) {
          setProviderName(parsed.business_name);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  return (
    <div className="flex-1 bg-[#f8fafc] -m-4 sm:-m-6 p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-3.5rem)]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              Welcome {providerName} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">Here's what's happening with your business today.</p>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm text-gray-600 shadow-sm shrink-0">
            Today : 25 May 2024
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">₹52,400</h3>
              </div>
              <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <span className="text-green-500 flex items-center mr-1 font-medium"><ArrowUpRight className="h-3 w-3 mr-0.5"/> 15.5%</span> from yesterday
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Requests</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">186</h3>
              </div>
              <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-500">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <span className="text-green-500 flex items-center mr-1 font-medium"><ArrowUpRight className="h-3 w-3 mr-0.5"/> 12.2%</span> from yesterday
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 font-medium">Pending Requests</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">24</h3>
              </div>
              <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                <Box className="h-5 w-5" />
              </div>
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <span className="text-red-500 flex items-center mr-1 font-medium"><ArrowDownRight className="h-3 w-3 mr-0.5"/> 5.9%</span> from yesterday
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 font-medium">Completed</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">145</h3>
              </div>
              <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-500">
                <Truck className="h-5 w-5" />
              </div>
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <span className="text-green-500 flex items-center mr-1 font-medium"><ArrowUpRight className="h-3 w-3 mr-0.5"/> 16.1%</span> from yesterday
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Line Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Revenue Overview</h2>
              <div className="flex items-center gap-1 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-600 cursor-pointer hover:bg-gray-50">
                Last 7 Days
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `${value / 1000}K`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, "Revenue"]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#6366f1" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Request Summary</h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 flex-1">
              <div className="w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {orderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number, name: string) => [`${value} Requests`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2.5 flex-1 w-full max-w-[200px]">
                {orderData.map((item) => {
                  const total = orderData.reduce((acc, curr) => acc + curr.value, 0)
                  const percentage = ((item.value / total) * 100).toFixed(1)
                  return (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-gray-600 font-medium">{item.name}</span>
                      </div>
                      <div className="text-gray-900 font-semibold">
                        {item.value} <span className="text-gray-400 font-normal text-xs ml-1">({percentage}%)</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Lists Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Orders */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Recent Requests</h2>
              <button className="text-sm font-semibold text-[#6366f1] hover:text-indigo-700">View All Requests</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead>
                  <tr className="text-gray-500 border-b border-gray-100">
                    <th className="pb-3 font-medium px-2">Request ID</th>
                    <th className="pb-3 font-medium px-2">Customer</th>
                    <th className="pb-3 font-medium px-2">Amount</th>
                    <th className="pb-3 font-medium px-2">Status</th>
                    <th className="pb-3 font-medium px-2">Date</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  {recentOrders.map((order, i) => (
                    <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="py-4 px-2 font-medium text-gray-900">{order.id}</td>
                      <td className="py-4 px-2">{order.customer}</td>
                      <td className="py-4 px-2 font-medium">{order.amount}</td>
                      <td className="py-4 px-2">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                          order.status === 'Pending' ? 'bg-orange-100 text-orange-600' :
                          order.status === 'Confirmed' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-gray-500">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Notifications</h2>
            <div className="space-y-6">
              {notifications.map((notif, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`mt-0.5 p-1.5 rounded-full shrink-0 ${
                    notif.type === 'new' ? 'bg-orange-100 text-orange-500' :
                    notif.type === 'payment' ? 'bg-green-100 text-green-500' :
                    notif.type === 'alert' ? 'bg-red-100 text-red-500' :
                    'bg-yellow-100 text-yellow-500'
                  }`}>
                    {notif.type === 'new' && <Box className="w-4 h-4" />}
                    {notif.type === 'payment' && <CheckCircle2 className="w-4 h-4" />}
                    {notif.type === 'alert' && <AlertCircle className="w-4 h-4" />}
                    {notif.type === 'review' && <Heart className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{notif.text}</p>
                    <p className="text-xs text-gray-400 mt-1">{notif.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
