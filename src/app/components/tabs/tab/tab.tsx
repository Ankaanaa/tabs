'use client'
import { ITab } from '@/app/types/tab'
import { usePathname, useRouter } from 'next/navigation'
import './tab.scss'
interface IProps extends ITab {
  onPin: (id: number) => void
}
const Tab = (props: IProps) => {
  const router = useRouter()
  const pathname = usePathname()
  return (
    <div className='tab'>
      <div className='tab__container'>
        <button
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
