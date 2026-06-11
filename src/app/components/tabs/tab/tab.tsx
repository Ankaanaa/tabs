'use client'
import { ITab } from '@/app/types/tab'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { usePathname, useRouter } from 'next/navigation'
import './tab.scss'
interface IProps extends ITab {
  onPin: (id: number) => void
}
const Tab = (props: IProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: props.id,
      disabled: props.pinned,
    })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div className='tab' style={style} ref={setNodeRef}>
      <div className='tab__container'>
        <button
          {...listeners}
          {...attributes}
          className={`tab__btn ${pathname === props.path ? 'tab-active' : ''}`}
          onClick={() => router.push(props.path)}
        >
          {props.title}
        </button>
        <div onClick={() => props.onPin(props.id)} className='tab__pinnen'>
          {props.pinned ? 'Tab anpinnen' : 'Tab pinnen'}
        </div>
      </div>
    </div>
  )
}

export default Tab
