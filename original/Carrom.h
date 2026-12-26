// Carrom.h : main header file for the CARROM application
//

#if !defined(AFX_CARROM_H__53FABB94_658E_11D5_8547_DD80BF6AEF38__INCLUDED_)
#define AFX_CARROM_H__53FABB94_658E_11D5_8547_DD80BF6AEF38__INCLUDED_

#if _MSC_VER > 1000
#pragma once
#endif // _MSC_VER > 1000

#ifndef __AFXWIN_H__
	#error include 'stdafx.h' before including this file for PCH
#endif

#include "resource.h"       // main symbols

#define M_PI		3.14159265358979323846
#define M_SQRT_3	1.73205080756887719
#define M_SQRT_2	1.41421356237309514

/////////////////////////////////////////////////////////////////////////////
// CCarromApp:
// See Carrom.cpp for the implementation of this class
//
class CCarromApp : public CWinApp
{
public:
	CCarromApp();

// Overrides
	// ClassWizard generated virtual function overrides
	//{{AFX_VIRTUAL(CCarromApp)
	public:
	virtual BOOL InitInstance();
	virtual BOOL OnIdle(LONG lCount);
	//}}AFX_VIRTUAL

// Implementation

public:
	//{{AFX_MSG(CCarromApp)
		// NOTE - the ClassWizard will add and remove member functions here.
		//    DO NOT EDIT what you see in these blocks of generated code !
	//}}AFX_MSG
	DECLARE_MESSAGE_MAP()
};


/////////////////////////////////////////////////////////////////////////////

//{{AFX_INSERT_LOCATION}}
// Microsoft Visual C++ will insert additional declarations immediately before the previous line.

#endif // !defined(AFX_CARROM_H__53FABB94_658E_11D5_8547_DD80BF6AEF38__INCLUDED_)
