import React, { useEffect, useState, useMemo } from 'react'
import { Plus, Search, Edit, Trash2, User, Calendar } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNotification } from '../context/NotificationContext'
import { postsAPI } from '../services/api'
import Button from '../components/UI/Button'
import Table from '../components/UI/Table'
import Pagination from '../components/UI/Pagination'
import Modal from '../components/UI/Modal'
import LoadingSpinner from '../components/UI/LoadingSpinner'

function Posts() {
  const { posts, users, dispatch, currentPage, itemsPerPage, searchTerm } = useApp()
  const { showSuccess, showError } = useNotification()
  const [loading, setLoading] = useState(false)
  const [sortBy, setSortBy] = useState('title')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showModal, setShowModal] = useState(false)
  const [editingPost, setEditingPost] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    userId: ''
  })

  useEffect(() => {
    if (posts.length === 0) {
      fetchPosts()
    }
  }, [posts.length])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const response = await postsAPI.getAll()
      dispatch({ type: 'SET_POSTS', payload: response.data })
    } catch (error) {
      showError('Failed to fetch posts')
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedPosts = useMemo(() => {
    let filtered = posts.filter(post =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.body.toLowerCase().includes(searchTerm.toLowerCase())
    )

    filtered.sort((a, b) => {
      let aValue, bValue
      
      if (sortBy === 'author') {
        const aUser = users.find(u => u.id === a.userId)
        const bUser = users.find(u => u.id === b.userId)
        aValue = aUser?.name?.toLowerCase() || ''
        bValue = bUser?.name?.toLowerCase() || ''
      } else {
        aValue = a[sortBy]?.toString().toLowerCase() || ''
        bValue = b[sortBy]?.toString().toLowerCase() || ''
      }
      
      if (sortOrder === 'asc') {
        return aValue.localeCompare(bValue)
      } else {
        return bValue.localeCompare(aValue)
      }
    })

    return filtered
  }, [posts, users, searchTerm, sortBy, sortOrder])

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredAndSortedPosts.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredAndSortedPosts, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredAndSortedPosts.length / itemsPerPage)

  const handleSearch = (e) => {
    dispatch({ type: 'SET_SEARCH_TERM', payload: e.target.value })
  }

  const handleSort = (column, order) => {
    setSortBy(column)
    setSortOrder(order)
  }

  const handlePageChange = (page) => {
    dispatch({ type: 'SET_CURRENT_PAGE', payload: page })
  }

  const openModal = (post = null) => {
    setEditingPost(post)
    setFormData(post ? {
      title: post.title,
      body: post.body,
      userId: post.userId.toString()
    } : {
      title: '',
      body: '',
      userId: users.length > 0 ? users[0].id.toString() : ''
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingPost(null)
    setFormData({
      title: '',
      body: '',
      userId: ''
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const postData = {
        ...formData,
        userId: parseInt(formData.userId)
      }

      if (editingPost) {
        // Update post
        const response = await postsAPI.update(editingPost.id, postData)
        dispatch({ type: 'UPDATE_POST', payload: { ...editingPost, ...postData } })
        showSuccess('Post updated successfully')
      } else {
        // Create post
        const newPost = {
          id: Date.now(), // Mock ID
          ...postData
        }
        dispatch({ type: 'ADD_POST', payload: newPost })
        showSuccess('Post created successfully')
      }
      closeModal()
    } catch (error) {
      showError(editingPost ? 'Failed to update post' : 'Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postsAPI.delete(postId)
        dispatch({ type: 'DELETE_POST', payload: postId })
        showSuccess('Post deleted successfully')
      } catch (error) {
        showError('Failed to delete post')
      }
    }
  }

  const columns = [
    {
      key: 'title',
      label: 'Title',
      sortable: true,
      render: (value, post) => (
        <div>
          <div className="font-medium text-gray-900 line-clamp-2">
            {value}
          </div>
          <div className="text-sm text-gray-500 mt-1 line-clamp-2">
            {post.body.substring(0, 100)}...
          </div>
        </div>
      )
    },
    {
      key: 'author',
      label: 'Author',
      sortable: true,
      render: (_, post) => {
        const author = users.find(u => u.id === post.userId)
        return (
          <div className="flex items-center">
            <img
              className="w-8 h-8 rounded-full mr-3"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(author?.name || 'Unknown')}&background=3b82f6&color=fff`}
              alt={author?.name || 'Unknown'}
            />
            <div>
              <div className="font-medium text-gray-900">{author?.name || 'Unknown'}</div>
              <div className="text-sm text-gray-500">{author?.email || ''}</div>
            </div>
          </div>
        )
      }
    },
    {
      key: 'id',
      label: 'Post ID',
      sortable: true,
      render: (value) => (
        <span className="text-sm font-mono text-gray-600">#{value}</span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, post) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openModal(post)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(post.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
          <p className="text-gray-600">Manage blog posts and articles</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Post
        </Button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search posts..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Posts table */}
      <Table
        columns={columns}
        data={paginatedPosts}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={itemsPerPage}
        totalItems={filteredAndSortedPosts.length}
      />

      {/* Post Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingPost ? 'Edit Post' : 'Add New Post'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter post title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Author
            </label>
            <select
              required
              className="input-field"
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
            >
              <option value="">Select an author</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Content
            </label>
            <textarea
              required
              rows={6}
              className="input-field resize-none"
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              placeholder="Write your post content here..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {editingPost ? 'Update' : 'Create'} Post
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Posts