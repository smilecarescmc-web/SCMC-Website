import type {InputProps} from 'sanity'

export function ArabicInput(props: InputProps) {
  return <div className="scmc-studio-arabic-input" dir="rtl">{props.renderDefault(props)}</div>
}
