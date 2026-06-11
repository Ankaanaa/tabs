'use client'
import { tabsStore as initialTabs } from '@/app/store/tabs'
import { ITab } from '@/app/types/tab'
import { useState } from 'react'
import Tab from './tab/tab'
import './tabs.scss'
const Tabs = () => {
  const [tabs, setTabs] = useState<ITab[]>(initialTabs)
  const togglePin = (id: number) => {
    debugger
    setTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, pinned: !tab.pinned } : tab))
    )
  }
  return (
    <nav className='tabs'>
      <div>dasd</div>
      {tabs.map((el: ITab) => {
        return (
          <Tab
            id={el.id}
            path={el.path}
            title={el.title}
            pinned={el.pinned}
            onPin={togglePin}
          />
        )
      })}
    </nav>
  )
}

export default Tabs
