// SoundStream.h: interface for the CSoundStream class.
//
//////////////////////////////////////////////////////////////////////

#if !defined(AFX_SOUNDSTREAM_H__2B5EEB01_DA74_11D5_854A_FE3C339E362B__INCLUDED_)
#define AFX_SOUNDSTREAM_H__2B5EEB01_DA74_11D5_854A_FE3C339E362B__INCLUDED_

#if _MSC_VER > 1000
#pragma once
#endif // _MSC_VER > 1000

#include <mmsystem.h>
#include <dsound.h>

//////////////////////////////////////////////////////////////////////
// CSoundStream
//////////////////////////////////////////////////////////////////////
class CSoundStream
{
private:
public:
CSoundStream();
~CSoundStream();
void Test();
};
/* These are some of the APIs used in Space Cadet Pinball.
WINMM.mciSendCommandA
WINMM.mmioAscend
WINMM.mmioClose
WINMM.mmioDescend
WINMM.mmioOpenA
WINMM.mmioRead
WINMM.sndPlaySoundA
WINMM.timeGetTime
WINMM.waveOutClose
WINMM.waveOutGetDevCapsA
WINMM.waveOutGetNumDevs
WINMM.waveOutGetPosition
WINMM.waveOutOpen
WINMM.waveOutPause
WINMM.waveOutPrepareHeader
WINMM.waveOutReset
WINMM.waveOutRestart
WINMM.waveOutUnprepareHeader
WINMM.waveOutWrite
*/
//////////////////////////////////////////////////////////////////////
// End of my code
//////////////////////////////////////////////////////////////////////

#endif // !defined(AFX_SOUNDSTREAM_H__2B5EEB01_DA74_11D5_854A_FE3C339E362B__INCLUDED_)
