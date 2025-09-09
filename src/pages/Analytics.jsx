import React, { useEffect, useState } from 'react'
import { 
  TrendingUp, 
  Users, 
  FileText, 
  Eye, 
  MessageCircle, 
  Calendar,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNotification } from '../context/NotificationContext'
import LoadingSpinner from '../components/UI/LoadingSpinner'

function Analytics() {
  const { users, posts } = useApp()
  const { showError } = useNotification()
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState({
    totalViews: 0,
    totalComments: 0,
    engagementRate: 0,
    topUsers: [],
    postsByMonth: [],
    userGrowth: [],
    popularPosts: []
  })

  useEffect(() => {
    generateAnalytics()
  }, [users, posts])

  const generateAnalytics = () => {
    try {
      setLoading(true)
      
      // Generate mock analytics data
      const totalViews = Math.floor(Math.random() * 50000) + 10000
      const totalComments = Math.floor(Math.random() * 5000) + 1000
      const engagementRate = Math.floor(Math.random() * 30) + 15

      // Top users by post count
      const userPostCounts = users.map(user => ({
        ...user,
        postCount: posts.filter(post => post.userId === user.id).length,
        views: Math.floor(Math.random() * 5000) + 100,
        engagement: Math.floor(Math.random() * 100) + 10
      })).sort((a, b) => b.postCount - a.postCount).slice(0, 5)

      // Posts by month (mock data)
      const postsByMonth = [
        { month: 'Jan', posts: Math.floor(Math.random() * 20) + 5 },
        { month: 'Feb', posts: Math.floor(Math.random() * 20) + 5 },
        { month: 'Mar', posts: Math.floor(Math.random() * 20) + 5 },
        { month: 'Apr', posts: Math.floor(Math.random() * 20) + 5 },
        { month: 'May', posts: Math.floor(Math.random() * 20) + 5 },
        { month: 'Jun', posts: Math.floor(Math.random() * 20) + 5 }
      ]

      // User growth (mock data)
      const userGrowth = [
        { month: 'Jan', users: Math.floor(Math.random() * 10) + 2 },
        { month: 'Feb', users: Math.floor(Math.random() * 10) + 2 },
        { month: 'Mar', users: Math.floor(Math.random() * 10) + 2 },
        { month: 'Apr', users: Math.floor(Math.random() * 10) + 2 },
        { month: 'May', users: Math.floor(Math.random() * 10) + 2 },
        { month: 'Jun', users: Math.floor(Math.random() * 10) + 2 }
      ]

      // Popular posts
      const popularPosts = posts.slice(0, 5).map(post => ({
        ...post,
        views: Math.floor(Math.random() * 1000) + 100,
        likes: Math.floor(Math.random() * 100) + 10,
        comments: Math.floor(Math.random() * 50) + 5
      })).sort((a, b) => b.views - a.views)

      setAnalytics({
        totalViews,
        totalComments,
        engagementRate,
        topUsers: userPostCounts,
        postsByMonth,
        userGrowth,
        popularPosts
      })

    } catch (error) {
      console.error('Error generating analytics:', error)
      showError('Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const metricCards = [
    {
      title: 'Total Views',
      value: analytics.totalViews.toLocaleString(),
      icon: Eye,
      color: 'bg-blue-500',
      change: '+12.5%',
      changeType: 'positive'
    },
    {
      title: 'Total Comments',
      value: analytics.totalComments.toLocaleString(),
      icon: MessageCircle,
      color: 'bg-green-500',
      change: '+8.2%',
      changeType: 'positive'
    },
    {
      title: 'Engagement Rate',
      value: `${analytics.engagementRate}%`,
      icon: Activity,
      color: 'bg-purple-500',
      change: '+3.1%',
      changeType: 'positive'
    },
    {
      title: 'Active Users',
      value: Math.floor(users.length * 0.7),
      icon: Users,
      color: 'bg-orange-500',
      change: '-2.4%',
      changeType: 'negative'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600">Track your platform's performance and user engagement</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon
          return (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${metric.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                </div>
              </div>
              <div className="mt-4">
                <span className={`text-sm font-medium ${
                  metric.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.change}
                </span>
                <span className="text-sm text-gray-500 ml-1">from last month</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Posts by Month Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Posts by Month</h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {analytics.postsByMonth.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="w-12 text-sm text-gray-600">{item.month}</div>
                <div className="flex-1 mx-3">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.posts / 25) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="w-8 text-sm font-medium text-gray-900">{item.posts}</div>
              </div>
            ))}
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">User Growth</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {analytics.userGrowth.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="w-12 text-sm text-gray-600">{item.month}</div>
                <div className="flex-1 mx-3">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.users / 12) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="w-8 text-sm font-medium text-gray-900">{item.users}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Users */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Top Contributors</h3>
          <div className="space-y-4">
            {analytics.topUsers.map((user, index) => (
              <div key={user.id} className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-800 text-sm font-medium">
                    {index + 1}
                  </span>
                </div>
                <img
                  className="w-10 h-10 rounded-full"
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=3b82f6&color=fff`}
                  alt={user.name}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.postCount} posts • {user.views} views</p>
                </div>
                <div className="text-sm text-gray-500">
                  {user.engagement}% engagement
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Posts */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Popular Posts</h3>
          <div className="space-y-4">
            {analytics.popularPosts.map((post, index) => (
              <div key={post.id} className="border-l-4 border-primary-500 pl-4">
                <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
                  {post.title}
                </h4>
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                  <span className="flex items-center">
                    <Eye className="w-3 h-3 mr-1" />
                    {post.views}
                  </span>
                  <span className="flex items-center">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    {post.comments}
                  </span>
                  <span>#{post.id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              {((analytics.totalViews / posts.length) || 0).toFixed(0)}
            </div>
            <div className="text-sm text-gray-600">Average Views per Post</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {((posts.length / users.length) || 0).toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">Posts per User</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {analytics.engagementRate}%
            </div>
            <div className="text-sm text-gray-600">Overall Engagement</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics