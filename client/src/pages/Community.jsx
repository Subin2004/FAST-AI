import React, { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { Heart } from 'lucide-react'
import { dummyPublishedCreationData } from '../assets/assets'
import axios from 'axios'
import toast from 'react-hot-toast'

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL

const Community = () => {
  const [creations, setCreations] = useState([])
  const { user } = useUser()
  const [loading, setLoading] = useState(true)
  const { getToken } = useAuth()

  const fetchCreations = async () => {
    try {
      const { data } = await axios.get('/api/ai/get-published-creations', {
        headers: { Authorization: `Bearer ${await getToken()}` }
      })
      if (data.success) {
        setCreations(data.creations)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message) 
    }
    setLoading(false)
  }
  const imageLIkeToggle = async (id) =>{
    try {
      const { data } = await axios.post('/api/ai/toggle-like-creations',{id}, {
        headers: { Authorization: `Bearer ${await getToken()}` }
      })
      if (data.success){
        toast.success(data.message)
        await fetchCreations()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
       toast.error(error.message)
    }
  }


  useEffect(() => {
    if (user) {
      fetchCreations()
    }
  }, [user])

  return !loading ? (
    <div className='flex-1 h-full flex flex-col gap-4 p-6'>
      <h1 className='text-2xl font-bold'>Community Creations</h1>
      <div className='bg-white h-full w-full rounded-xl overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4'>
        {loading ? (
          <div>Loading...</div>
        ) : creations.length > 0 ? (
          creations.map((creation, index) => (
            <div key={index} className='relative group rounded-lg overflow-hidden'>
              <img 
                src={creation.content} 
                alt={creation.prompt || 'AI creation'} 
                className='w-full h-64 object-cover'
              />
              <div className='absolute inset-0 flex flex-col justify-end p-3 bg-gradient-to-b from-transparent to-black/80 opacity-0 group-hover:opacity-100 transition-opacity'>
                <p className='text-sm text-white'>{creation.prompt}</p>
                <div className='flex gap-1 items-center justify-end mt-2'>
                  <p className='text-white'>{creation.likes.length}</p>
                  <Heart onClick={()=> imageLIkeToggle(creation.id)}
                    className={`min-w-5 h-5 hover:scale-110 cursor-pointer ${
                      creation.likes.includes(user?.id) 
                        ? 'fill-red-500 text-red-600' 
                        : 'text-white'
                    }`}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div>No creations found</div>
        )}
      </div>
    </div>
  ) : (
    <div className='flex justify-center items-center h-full'>
      <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
    </div>
  )
}

export default Community