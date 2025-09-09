import React, { useEffect, useState, useMemo } from 'react'
import { Plus, Search, Edit, Trash2, Mail, Phone } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNotification } from '../context/NotificationContext'
import { usersAPI } from '../services/api'
import Button from '../components/UI/Button'
import Table from '../components/UI/Table'
import Pagination from '../components/UI/Pagination'
import Modal from '../components/UI/Modal'
import LoadingSpinner from '../components/UI/LoadingSpinner'

function Users() {
  const { users, dispatch, currentPage, itemsPerPage, searchTerm } = useApp()
  const { showSuccess, showError } = useNotification()
  const [loading, setLoading] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    company: { name: '' }
  })

  useEffect(() => {
    if (users.length === 0) {
      fetchUsers()
    }
  }, [users.length])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await usersAPI.getAll()
      dispatch({ type: 'SET_USERS', payload: response.data })
    } catch (error) {
      showError('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    filtered.sort((a, b) => {
      const aValue = a[sortBy]?.toString().toLowerCase() || ''
      const bValue = b[sortBy]?.toString().toLowerCase() || ''
      
      if (sortOrder === 'asc') {
        return aValue.localeCompare(bValue)
      } else {
        return bValue.localeCompare(aValue)
      }
    })

    return filtered
  }, [users, searchTerm, sortBy, sortOrder])

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredAndSortedUsers.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredAndSortedUsers, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage)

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

  const openModal = (user = null) => {
    setEditingUser(user)
    setFormData(user ? {
      name: user.name,
      email: user.email,
      phone: user.phone,
      website: user.website,
      company: { name: user.company?.name || '' }
    } : {
      name: '',
      email: '',
      phone: '',
      website: '',
      company: { name: '' }
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingUser(null)
    setFormData({
      name: '',
      email: '',
      phone: '',
      website: '',
      company: { name: '' }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editingUser) {
        // Update user
        const response = await usersAPI.update(editingUser.id, formData)
        dispatch({ type: 'UPDATE_USER', payload: { ...editingUser, ...formData } })
        showSuccess('User updated successfully')
      } else {
        // Create user
        const newUser = {
          id: Date.now(), // Mock ID
          ...formData
        }
        dispatch({ type: 'ADD_USER', payload: newUser })
        showSuccess('User created successfully')
      }
      closeModal()
    } catch (error) {
      showError(editingUser ? 'Failed to update user' : 'Failed to create user')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await usersAPI.delete(userId)
        dispatch({ type: 'DELETE_USER', payload: userId })
        showSuccess('User deleted successfully')
      } catch (error) {
        showError('Failed to delete user')
      }
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (value, user) => (
        <div className="flex items-center">
          <img
            className="w-8 h-8 rounded-full mr-3"
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=3b82f6&color=fff`}
            alt={user.name}
          />
          <div>
            <div className="font-medium text-gray-900">{user.name}</div>
            <div className="text-sm text-gray-500">{user.username}</div>
          </div>
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (value) => (
        <div className="flex items-center">
          <Mail className="w-4 h-4 text-gray-400 mr-2" />
          <span className="text-sm text-gray-900">{value}</span>
        </div>
      )
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: false,
      render: (value) => (
        <div className="flex items-center">
          <Phone className="w-4 h-4 text-gray-400 mr-2" />
          <span className="text-sm text-gray-900">{value}</span>
        </div>
      )
    },
    {
      key: 'company',
      label: 'Company',
      sortable: false,
      render: (value) => (
        <span className="text-sm text-gray-900">{value?.name || '-'}</span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, user) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openModal(user)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(user.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600">Manage your user accounts</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search users..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Users table */}
      <Table
        columns={columns}
        data={paginatedUsers}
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
        totalItems={filteredAndSortedUsers.length}
      />

      {/* User Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingUser ? 'Edit User' : 'Add New User'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              className="input-field"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              className="input-field"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Website
            </label>
            <input
              type="url"
              className="input-field"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <input
              type="text"
              className="input-field"
              value={formData.company.name}
              onChange={(e) => setFormData({ 
                ...formData, 
                company: { name: e.target.value } 
              })}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {editingUser ? 'Update' : 'Create'} User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Users