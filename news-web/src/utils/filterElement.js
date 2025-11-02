function filterHtmlTagsOnlyText(htmlString) {
  if (typeof htmlString !== 'string') {
    return ''
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlString, 'text/html')

  // 移除所有 <script> 和 <style> 标签（包括其内部内容）
  const scripts = doc.querySelectorAll('script, style')
  scripts.forEach((elem) => elem.remove())

  // 再提取剩余内容的纯文本
  return doc.body.textContent || ''
}

export default filterHtmlTagsOnlyText
