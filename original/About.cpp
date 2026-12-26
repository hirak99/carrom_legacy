// About.cpp : implementation file
//

#include "stdafx.h"
#include "Carrom.h"
#include "About.h"

#ifdef _DEBUG
#define new DEBUG_NEW
#undef THIS_FILE
static char THIS_FILE[] = __FILE__;
#endif

/////////////////////////////////////////////////////////////////////////////
// About dialog


About::About(CWnd* pParent /*=NULL*/)
	: CDialog(About::IDD, pParent)
{
	//{{AFX_DATA_INIT(About)
	//}}AFX_DATA_INIT
}


void About::DoDataExchange(CDataExchange* pDX)
{
	CDialog::DoDataExchange(pDX);
	//{{AFX_DATA_MAP(About)
	//}}AFX_DATA_MAP
}


BEGIN_MESSAGE_MAP(About, CDialog)
	//{{AFX_MSG_MAP(About)
	ON_BN_CLICKED(IDC_WEBSITE, OnWebsite)
	ON_BN_CLICKED(IDC_EMAIL, OnEmail)
	//}}AFX_MSG_MAP
END_MESSAGE_MAP()

/////////////////////////////////////////////////////////////////////////////
// About message handlers

void About::OnWebsite() 
{
	ShellExecute(m_hWnd,"open","http://www.geocities.com/hirak_99/goodies/carrom.html",
		NULL,NULL,SW_SHOW);
}

void About::OnEmail() 
{
	ShellExecute(m_hWnd,"open","mailto:hirak_99@yahoo.com?subject=Carrom",
		NULL,NULL,SW_SHOW);
}
