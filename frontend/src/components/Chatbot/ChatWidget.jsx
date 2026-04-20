import { useState, useRef, useEffect } from 'react'
import { SendOutlined, MessageOutlined, CloseOutlined, LoadingOutlined } from '@ant-design/icons'
import { askChatbot } from '../../api/client'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Xin chào! Tôi có thể giúp bạn truy vấn dữ liệu ClassicModels. Hãy hỏi tôi bất cứ điều gì!' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const question = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: question }])
    setLoading(true)

    try {
      const res = await askChatbot(question)
      const data = res.data

      let botMessage = { role: 'bot', content: data.answer || 'Không có kết quả.' }
      if (data.sql) {
        botMessage.sql = data.sql
      }
      if (data.data && data.data.length > 0) {
        botMessage.tableData = data.data.slice(0, 10)
      }
      setMessages(prev => [...prev, botMessage])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: 'Đã xảy ra lỗi. Vui lòng thử lại.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend()
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)} id="chat-toggle">
        {open ? <CloseOutlined /> : <MessageOutlined />}
      </button>

      {open && (
        <div className="chat-panel" id="chat-panel">
          <div className="chat-panel-header">
            <h3>💬 AI Chatbot</h3>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>Powered by Gemini</span>
          </div>

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role}`}>
                <div>{msg.content}</div>
                {msg.sql && (
                  <div className="sql-display">
                    SQL: {msg.sql}
                  </div>
                )}
                {msg.tableData && (
                  <div style={{ marginTop: 8, fontSize: 11, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          {Object.keys(msg.tableData[0]).map(key => (
                            <th key={key} style={{ padding: '3px 6px', borderBottom: '1px solid #334155', textAlign: 'left', color: '#94a3b8' }}>
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {msg.tableData.map((row, i) => (
                          <tr key={i}>
                            {Object.values(row).map((val, j) => (
                              <td key={j} style={{ padding: '3px 6px', borderBottom: '1px solid rgba(51,65,85,0.3)' }}>
                                {String(val)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat-message bot">
                <LoadingOutlined /> Đang xử lý...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Hỏi gì đó về dữ liệu..."
              disabled={loading}
              id="chat-input"
            />
            <button onClick={handleSend} disabled={loading} id="chat-send">
              <SendOutlined />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
