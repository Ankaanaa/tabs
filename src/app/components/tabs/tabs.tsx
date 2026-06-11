'use client'
import { tabsStore as initialTabs } from '@/app/store/tabs'
import { ITab } from '@/app/types/tab'
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core'
import { useEffect, useState } from 'react'
import Tab from './tab/tab'
import './tabs.scss'

import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
const Tabs = () => {
  const [tabs, setTabs] = useState<ITab[]>(() => {
    if (typeof window === 'undefined') return initialTabs

    const savedTabs = localStorage.getItem('tabs')
    return savedTabs ? JSON.parse(savedTabs) : initialTabs
  })
  useEffect(() => {
    localStorage.setItem('tabs', JSON.stringify(tabs))
  }, [tabs])
  const [isListOpen, setIsListOpen] = useState<boolean>(false)
  const togglePin = (id: number) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === id ? { ...tab, pinned: !tab.pinned } : tab))
    )
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) return

    setTabs((prev) => {
      const activeId = active.id as number
      const overId = over.id as number

      const activeItem = prev.find((el: ITab) => el.id === activeId)
      const overItem = prev.find((el: ITab) => el.id === overId)

      if (!activeItem || !overItem) return prev

      if (overItem.pinned) return prev

      const pinnedTabs = prev.filter((el: ITab) => el.pinned)
      const normalTabs = prev.filter((el: ITab) => !el.pinned)

      const oldIndexTab = normalTabs.findIndex((el: ITab) => el.id === activeId)
      const newIndexTab = normalTabs.findIndex((el: ITab) => el.id === overId)

      if (oldIndexTab === -1 || newIndexTab === -1) return prev

      const reordered = arrayMove(normalTabs, oldIndexTab, newIndexTab)

      return [...pinnedTabs, ...reordered]
    })
  }
  const pinnedTabs = tabs.filter((el: ITab) => el.pinned)
  const normalTabs = tabs.filter((el: ITab) => !el.pinned)
  console.log(pinnedTabs)
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <nav className='tabs'>
        <div className='tabs__pins__container'>
          <div className='tabs__pins'>pin</div>
          <div className='tabs__pinned'>
            {pinnedTabs.map((el: ITab) => {
              return <div key={el.id}>{el.title}</div>
            })}
          </div>
        </div>
        <SortableContext
          items={normalTabs.map((el: ITab) => el.id)}
          strategy={horizontalListSortingStrategy}
        >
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
        </SortableContext>
        <div className='tabs__list'>
          <div className='tabs__array'>˄</div>
        </div>
      </nav>
    </DndContext>
  )
}

export default Tabs
