'use client'
import { tabsStore as initialTabs } from '@/app/store/tabs'
import { ITab } from '@/app/types/tab'
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Tab from './tab/tab'
import './tabs.scss'

import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useRouter } from 'next/navigation'
const Tabs = () => {
  const router = useRouter()
  const [tabs, setTabs] = useState<ITab[]>(() => {
    if (typeof window === 'undefined') return initialTabs

    const savedTabs = localStorage.getItem('tabs')
    return savedTabs ? JSON.parse(savedTabs) : initialTabs
  })

  const containerRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<Map<number, HTMLDivElement>>(new Map())
  useEffect(() => {
    localStorage.setItem('tabs', JSON.stringify(tabs))
  }, [tabs])
  const [isListOpen, setIsListOpen] = useState<boolean>(false)
  const togglePin = (tabId: number) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === tabId ? { ...tab, pinned: !tab.pinned } : tab
      )
    )
  }
  const [hiddenTabIds, setHiddenTabIds] = useState<number[]>([])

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
  const pinnedTabs = useMemo(() => tabs.filter((el) => el.pinned), [tabs])
  const normalTabs = useMemo(() => tabs.filter((el) => !el.pinned), [tabs])
  const calculateVisibility = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const containerWidth = container.offsetWidth
    const dropdownWidth = 60

    let usedWidth = 0

    pinnedTabs.forEach((tab) => {
      const el = tabsRef.current.get(tab.id)
      if (el) usedWidth += el.getBoundingClientRect().width
    })

    const newHiddenIds: number[] = []

    normalTabs.forEach((tab) => {
      const el = tabsRef.current.get(tab.id)
      if (!el) return

      const wasHidden = el.style.display === 'none'
      if (wasHidden) {
        el.style.display = 'block'
        el.style.visibility = 'hidden'
        el.style.position = 'absolute'
      }

      const tabWidth = el.getBoundingClientRect().width

      if (wasHidden) {
        el.style.display = 'none'
        el.style.visibility = ''
        el.style.position = ''
      }

      if (usedWidth + tabWidth + dropdownWidth <= containerWidth) {
        usedWidth += tabWidth
      } else {
        newHiddenIds.push(tab.id)
      }
    })

    setHiddenTabIds((prev) => {
      const prevStr = JSON.stringify(prev.sort((a, b) => a - b))
      const newStr = JSON.stringify(newHiddenIds.sort((a, b) => a - b))
      return prevStr === newStr ? prev : newHiddenIds
    })
  }, [pinnedTabs, normalTabs])

  useLayoutEffect(() => {
    const timer = setTimeout(calculateVisibility, 30)

    const ro = new ResizeObserver(() =>
      requestAnimationFrame(calculateVisibility)
    )

    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', calculateVisibility)

    return () => {
      clearTimeout(timer)
      ro.disconnect()
      window.removeEventListener('resize', calculateVisibility)
    }
  }, [calculateVisibility])

  useEffect(() => {
    calculateVisibility()
  }, [tabs, calculateVisibility])

  const hiddenTabs = useMemo(
    () => normalTabs.filter((tab) => hiddenTabIds.includes(tab.id)),
    [normalTabs, hiddenTabIds]
  )
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <nav className='tabs' ref={containerRef}>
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
                key={el.path}
                id={el.id}
                path={el.path}
                title={el.title}
                pinned={el.pinned}
                hidden={hiddenTabIds.includes(el.id)}
                onPin={togglePin}
                registerTab={(id, node) => {
                  if (node) {
                    tabsRef.current.set(id, node)
                  }
                }}
              />
            )
          })}
        </SortableContext>
        <div className='tabs__list'>
          <div
            onClick={() => setIsListOpen((prev) => !prev)}
            className='tabs__array'
          >
            ˄
          </div>
          {isListOpen && (
            <div className='tabs__list__element'>
              {hiddenTabs.map((tab) => (
                <div key={tab.id} onClick={() => router.push(tab.path)}>
                  {tab.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </nav>
    </DndContext>
  )
}

export default Tabs
