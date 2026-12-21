import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { store } from './store'
import { site } from '../config'

// 주인 프로필(이름·사진)을 화면 어디서나 쓸 수 있게 나눠 주는 곳.
// 저장된 이름이 없으면 config.js의 site.author를 기본값으로 써요.
const ProfileContext = createContext({ name: site.author, avatar: '', loaded: false, update: () => {} })

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    store.getProfile().then((p) => {
      setProfile(p)
      setLoaded(true)
    })
  }, [])

  // 프로필 화면에서 저장하면 머리말·글 화면에도 바로 반영
  const update = useCallback((p) => setProfile(p), [])

  const value = {
    name: profile?.display_name?.trim() || site.author,
    avatar: profile?.avatar_url || '',
    loaded,
    update,
  }
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export function useProfile() {
  return useContext(ProfileContext)
}
