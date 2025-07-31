function InfoBox({ className, arr }) {
  return (
    <div className={`${className} items-center rounded-md bg-neutral-900 px-5 py-4 lg:flex`}>
      {arr.map((item, idx) => (
        <div
          key={idx}
          className={`w-full border-b text-white lg:border-b-0 lg:border-r  ${
            idx === arr.length - 1 ? 'border-transparent' : 'border-[#757384] pb-3 pr-[19px] lg:pb-0'
          } ${idx > 0 && 'pt-3 lg:pl-5 lg:pt-0 '} `}
        >
          <div className='flex items-center justify-between lg:block'>
            <p className='f-f-fg text-xs'>{item.title}</p>
            <p className='text-base font-medium text-[#E9E9F2] lg:text-[16px]'>{item.data}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default InfoBox
