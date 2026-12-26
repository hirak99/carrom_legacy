#if !defined(AFX_STARTDIALOG_H__322F5800_1D7D_11D7_854F_D4CF4C69FE77__INCLUDED_)
#define AFX_STARTDIALOG_H__322F5800_1D7D_11D7_854F_D4CF4C69FE77__INCLUDED_

#if _MSC_VER > 1000
#pragma once
#endif // _MSC_VER > 1000
// StartDialog.h : header file
//

/////////////////////////////////////////////////////////////////////////////
// CStartDialog dialog

class CStartDialog : public CDialog
{
// Construction
public:
	CStartDialog(CWnd* pParent = NULL);   // standard constructor

// Dialog Data
	//{{AFX_DATA(CStartDialog)
	enum { IDD = IDD_STARTGAME };
	int		m_nGameType;
	int		m_nPlayerType0;
	int		m_nPlayerType1;
	int		m_nPlayerType2;
	int		m_nPlayerType3;
	CString	m_strPlayerName0;
	CString	m_strPlayerName1;
	CString	m_strPlayerName2;
	CString	m_strPlayerName3;
	BOOL	m_bTwoPlayer;
	//}}AFX_DATA


// Overrides
	// ClassWizard generated virtual function overrides
	//{{AFX_VIRTUAL(CStartDialog)
	protected:
	virtual void DoDataExchange(CDataExchange* pDX);    // DDX/DDV support
	//}}AFX_VIRTUAL

// Implementation
protected:

	// Generated message map functions
	//{{AFX_MSG(CStartDialog)
	virtual BOOL OnInitDialog();
	afx_msg void OnChkTwoplayer();
	//}}AFX_MSG
	DECLARE_MESSAGE_MAP()
};

//{{AFX_INSERT_LOCATION}}
// Microsoft Visual C++ will insert additional declarations immediately before the previous line.

#endif // !defined(AFX_STARTDIALOG_H__322F5800_1D7D_11D7_854F_D4CF4C69FE77__INCLUDED_)
