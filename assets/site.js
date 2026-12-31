const $ = selector => document.querySelector(selector)
const menu = $('#menu')
const header = $('header')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
function toggle(open) {
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? 'Close' : 'Menu'
  header.classList.toggle('expanded',open)
}
menu.onclick = () => toggle(!header.classList.contains('expanded'))
document.addEventListener('click',e=>{
  if (!menu.contains(e.target)) toggle(false)
})
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && header.classList.contains('expanded')) {
    toggle(false)
    menu.focus()
  }
})
const sections = [...document.querySelectorAll('main section[id],footer')]
const navLinks = document.querySelectorAll('nav a')
let previous,scheduled=false
function updateHeader(){
  scheduled=false
  const section=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.42).pop()
  const current=location.pathname==='/' && section ? '/#'+section.id : location.pathname
  header.classList.toggle('compact',scrollY>45)
  if(previous===current)return
  previous=current
  for(const a of navLinks){
    if(a.getAttribute('href')===current) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
function scheduleHeader(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(updateHeader)
}
window.addEventListener('scroll',scheduleHeader,{passive:true})
window.addEventListener('resize',scheduleHeader)
updateHeader()
const headline = $('.headline')
if (headline) {
  const slides = [
    headline.innerHTML,
    ['Dining','Food & <i>drink</i>','From a pint at The White Horse to a shared meal at Swadisht, discover our venues in Norfolk.','Our businesses','#companies'],
    ['Celebrations','Our <i>events</i>','Our events and catering teams bring people together for weddings, private parties and corporate gatherings.','Plan an event','mailto:info@anantyagroup.com?subject=Event%20planning']
  ]
  // Hidden slides stay off the network until a visitor starts using the gallery.
  const images=[$('.back'),...$('#other-scenes').content.querySelectorAll('img')]
  let current=0
  function prepare(i){
    const photo=images[i]
    if(!photo.isConnected) $('.scenes').append(photo)
    return photo
  }
  function showImage(index){
    const next=prepare(index)
    const swap=()=>{
      if(index!==current || !next.naturalWidth)return
      images.forEach((img,i)=>img.classList.toggle('current',i===index))
    }
    if(next.complete && next.naturalWidth) swap()
    else next.decode().then(swap).catch(swap)
  }
  function change(direction){
    current=(current+direction+slides.length)%slides.length
    showImage(current)
    if(current===0) headline.innerHTML=slides[0]
    else {
      const [label,title,description,action,link]=slides[current]
      $('.headline .label').textContent=label
      $('h1').innerHTML=title
      $('.headline p').textContent=description
      const a=$('.headline a')
      a.href=link
      a.firstChild.textContent=action
    }
    if(motion.matches) headline.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
    $('.controls span').textContent='0'+(current+1)
    $('.controls b').style.setProperty('--index',current)
  }
  document.querySelectorAll('.controls button').forEach((button,i)=>{
    const direction=i?1:-1
    const warm=()=>prepare((current+direction+slides.length)%slides.length)
    button.addEventListener('pointerenter',warm)
    button.addEventListener('focus',warm)
    button.onclick=()=>change(direction)
  })
  let start
  $('.hero').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
  $('.hero').addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX
    if(Math.abs(dx)>65 && Math.abs(e.changedTouches[0].clientY-start.clientY)<45)change(dx<0?1:-1)
  })
}
if('IntersectionObserver' in window && motion.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting){
      target.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
      observer.unobserve(target)
    }
  }),{rootMargin:'120px 0px'})
  document.querySelectorAll('.pair,article,.wrap h2').forEach(el=>observer.observe(el))
}
header.addEventListener('focusout',e=>{if(e.relatedTarget && !header.contains(e.relatedTarget))toggle(false)})
function showLinkedDetails(){
  const target=document.getElementById(location.hash.slice(1))
  if(target?.tagName==='DETAILS') target.open=true
}
window.addEventListener('hashchange',showLinkedDetails)
showLinkedDetails()
