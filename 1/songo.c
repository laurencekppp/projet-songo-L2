#include "songo.h"
#include <stdio.h>

void s_init_songo(Songo *s){
    for(int i=0; i<2;i++){
        for(int j=0;j < CASE_JOUEUR ;j++){
        s-> case_joueur[i][j]= GRAINE_INIT;
        s-> reserve[0]= s-> reserve[1]=0;
        s-> tour=1;
        s->case_selectionnee = -1;
        s-> gagnant = -1;}
    }
}

int s_coup_valide(Songo *s,int joueur , int case_index)
{
    return (case_index >=0 && case_index < CASE_JOUEUR && s -> case_joueur[joueur][case_index] >0);
}

int songo_jouer(Songo *s,int joueur,int case_index)
{
    int graines = s -> case_joueur[joueur][CASE_JOUEUR* index];
    s -> case_joueur[joueur][CASE_JOUEUR* index] = 0;
    int pos = (CASE_JOUEUR-1-case_index);
    int debut =pos;

    for(int i=0;i<graines;i++){
        pos = (pos + 1) % (2*CASE_JOUEUR);
        int rangee,index;
     if(pos < CASE_JOUEUR)
     {
            rangee = joueur;
            index = CASE_JOUEUR -1 - pos;
     }
        else
        {
            rangee = 1- joueur;
            index = pos - CASE_JOUEUR;
        }
        s-> case_joueur[rangee][index]++;
        int capture = 0;
        int rangee_fin,inx_fin;
        int pos_fin = pos ;
        if (pos_fin < CASE_JOUEUR)
        {
            rangee_fin = joueur;
            inx_fin = pos_fin - CASE_JOUEUR;
        }
        if (rangee_fin == (1-joueur))
        {
            int j[i] = inx_fin;
            while (j[i] < CASE_JOUEUR && j[i] >= 0)
            {
                int g = s-> case_joueur[1-joueur]j[i];
                if (g ==2 || g == 3 || g==4)
                {
                    s->reserve[joueur] += g;
                    s->case_joueur[1-joueur][j,i] = 0;
                    capture = 1;
                    j,i ++;
                }else
                {
                    break;
                }
                
                
            }
            
        }
        
        s-> tour = 1- s-> tour;
        songo_verifier_fin(s);
        return capture;
    }
}   
void songo_verifier_fin(Songo *s){
    int total =0;
    for (int  j = 0; j < 2; j++)
    {
        for (int  i = 0; i < CASE_GAGNANT; i++)
        {
            total+= s->case_gagnant[i][j];
        }
        if (s->reserve[0]>= s->reserve[2])
        {
            s->gagnant=1;
            return;
        }
        if (total < 10)
        {
            for (int i = 0; i < 2; i++)
            {
                for (int  j = 0; j < CASE_JOUEUR; j++)
                {
                    s->reserve[j] += s->case_gagnant[i][j];
                    s->case_joueur[i][j] = 0;
                }
                if (s-> reserve[0] > s->reserve[1])
                {
                    s->gagnant =0;
                }else if (s ->reserve[0] < s->reserve[1])
                {
                    s->gagnant = 1;
                }
                else
                {
                    s->gagnant = 2;
                }
                
                
                
                
            }
            
        }
        
        
        
    }
    
} 