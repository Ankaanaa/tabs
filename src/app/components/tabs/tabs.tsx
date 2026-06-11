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
      <div className='tabs__pins__container'>
        <div className='tabs__pins'>pin</div>
        <div className='tabs__pinned'>
          {tabs
            .filter((el: ITab) => el.pinned === true)
            .map((el: ITab) => {
              return <div key={el.id}>{el.title}</div>
            })}
        </div>
      </div>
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
