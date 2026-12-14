126 MATHEMATICS 



## **Chapter** 

**7** 

# **BINOMIAL THEOREM** 

v **_Mathematics is a most exact science and its conclusions are capable of absolute proofs._ –** **_C.P.  STEINMETZ_** v 

### **<mark>7.1</mark> Introduction** 

In earlier classes, we have learnt how to find the squares and cubes of binomials like _a_ + _b_ and _a_ – _b_ . Using them, we could evaluate the numerical values of numbers like (98)<sup>2</sup> = (100 – 2)<sup>2</sup> , (999)<sup>3</sup> = (1000 – 1)<sup>3</sup> , etc. However, for higher powers like (98)<sup>5</sup> , (101)<sup>6</sup> , etc., the calculations become difficult by using repeated multiplication. This difficulty was overcome by a theorem known as binomial theorem. It gives an easier way to expand ( _a_ + _b_ )<sup>_n_</sup> , where _n_ is an integer or a rational number. In this Chapter, we study binomial theorem for positive integral indices only. 

### **<mark>7.2</mark> Binomial Theorem for Positive Integral Indices** 



**Blaise Pascal (1623-1662)** 

Let us have a look at the following identities done earlier: 

   - ( _a+ b_ )<sup>0</sup> = 1 _a_ + _b_ ≠ 0 

   - ( _a+ b_ )<sup>1</sup> = _a_ + _b_ 

   - ( _a+ b_ )<sup>2</sup> = _a_<sup>2</sup> + 2 _ab_ + _b_<sup>2</sup> 

   - ( _a+ b_ )<sup>3</sup> = _a_<sup>3</sup> + 3 _a_<sup>2</sup> _b_ + 3 _ab_<sup>2</sup> + _b_<sup>3</sup> 

- ( _a+ b_ )<sup>4</sup> = ( _a_ + _b_ )<sup>3</sup> ( _a_ + _b_ ) = _a_<sup>4</sup> + 4 _a_<sup>3</sup> _b_ + 6 _a_<sup>2</sup> _b_<sup>2</sup> + 4 _ab_<sup>3</sup> + _b_<sup>4</sup> 

- In these expansions, we observe that 

- (i) The total number of terms in the expansion is one more than the index. For example, in the expansion of ( _a + b_ )<sup>2</sup> , number of terms is 3 whereas the index of ( _a_ + _b_ )<sup>2</sup> is 2. 

- (ii) Powers of the first quantity ‘ _a_ ’ go on decreasing by 1 whereas the powers of the second quantity ‘ _b_ ’ increase by 1, in the successive terms. 

- (iii) In each term of the expansion, the sum of the indices of _a_ and _b_ is the same and is equal to the index of _a_ + _b_ . 

Reprint 2026-27 

BINOMIAL THEOREM       127 

We now arrange the coefficients in these expansions as follows (Fig 7.1): 



<!-- Start of picture text -->
Fig 7.1<br><!-- End of picture text -->

Do we observe any pattern in this table that will help us to write the next row? Yes we do. It can be seen that the addition of 1’s in the row for index 1 gives rise to 2 in the row for index 2. The addition of 1, 2 and 2, 1 in the row for index 2, gives rise to 3 and 3 in the row for index 3 and so on. Also, 1 is present at the beginning and at the end of each row. This can be continued till any index of our interest. 

We can extend the pattern given in Fig 7.2 by writing a few more rows. 



<!-- Start of picture text -->
Fig 7.2<br><!-- End of picture text -->

### **Pascal’s Triangle** 

The structure given in Fig 7.2  looks like a triangle with 1 at the top vertex and running down the two slanting sides. This array of numbers is known as _Pascal’s triangle_ , after the name of French mathematician Blaise Pascal. It is also known as _Meru Prastara_ by Pingla. 

Expansions for the higher powers of a binomial are also possible by using Pascal’s triangle. Let us expand (2 _x_ + 3 _y_ )<sup>5</sup> by using Pascal’s triangle. The row for index 5 is 1 5 10 10 5 1 Using this row and our observations (i), (ii) and (iii), we get (2 _x_ + 3 _y_ )<sup>5</sup> = (2 _x_ )<sup>5</sup> + 5(2 _x_ )<sup>4</sup> (3 _y_ ) + 10(2 _x_ )<sup>3</sup> (3 _y_ )<sup>2</sup> +10 (2 _x_ )<sup>2</sup> (3 _y_ )<sup>3</sup> + 5(2 _x_ )(3 _y_ )<sup>4</sup> +(3 _y_ )<sup>5</sup> = 32 _x_<sup>5</sup> + 240 _x_<sup>4</sup> y + 720 _x_<sup>3</sup> y<sup>2</sup> + 1080 _x_<sup>2</sup> _y_<sup>3</sup> + 810 _xy_<sup>4</sup> + 243 _y_<sup>5</sup> . 

Reprint 2026-27 

##### 128       MATHEMATICS 

Now, if we want to find the expansion of (2 _x_ + 3 _y_ )<sup>12</sup> , we are first required to get the row for index 12. This can be done by writing all the rows of the Pascal’s triangle till index 12. This is a slightly lengthy process. The process, as you observe, will become more difficult, if we need the expansions involving still larger powers. 

We thus try to find a rule that will help us to find the expansion of the binomial for any power without writing all the rows of the Pascal’s triangle, that come before the row of the desired index. 

For this, we make use of the concept of combinations studied earlier to rewrite 



<!-- Start of picture text -->
n n !<br>the numbers in the Pascal’s triangle. We know that   C r =  , 0 ≤ r ≤  n  and<br>r !( n – r )!<br>n  is a non-negative integer. Also,    n C0 = 1 =  n C n<br>The Pascal’s triangle can now be rewritten as (Fig 7.3)<br><!-- End of picture text -->



<!-- Start of picture text -->
Fig  7.3     Pascal’s triangle<br><!-- End of picture text -->

Observing this pattern, we can now write the row of the Pascal’s triangle for any index without writing the earlier rows. For example, for the index 7 the row would be 

7C 7C 7C 7C 7C 7C 7C 7C 0 1 2 3 4 5 6 7. 

Thus, using this row and the observations (i), (ii) and (iii), we have 

( _a_ + _b_ )<sup>7</sup> =<sup>7</sup> C0 _a_<sup>7+ 7C</sup> 1<sup>_a_6</sup><sup>_b_+7C</sup> 2<sup>_a_5</sup><sup>_b_2 +7C</sup> 3<sup>_a_4</sup><sup>_b_3 + 7C</sup> 4<sup>_a_3</sup><sup>_b_4 + 7C</sup> 5<sup>_a_2</sup><sup>_b_5 +7C</sup> 6<sup>_ab_6 + 7C</sup> 7<sup>_b_7</sup> An expansion of a binomial to any positive integral index say _n_ can now be visualised using these observations. We are now in a position to write the expansion of a binomial to any positive integral index. 

Reprint 2026-27 

BINOMIAL THEOREM       129 

**7.2.1** **_Binomial theorem for any positive integer n_** , 

( _a_ + _b_ )<sup>_n_</sup> =<sup>_n_</sup> C0 _a_<sup>_n_</sup> +<sup>_n_</sup> C1 _a_<sup>_n_–1</sup> _b_ +<sup>_n_</sup> C2 _a_<sup>_n_–</sup><sup>_2_</sup> _b_<sup>2</sup> + ...+<sup>_n_</sup> C _n_ – 1 _a_ . _b_<sup>_n_–1</sup> +<sup>_n_</sup> C _nb_<sup>_n_</sup> 

**Proof** The proof is obtained by applying principle of mathematical induction. Let the given statement be 

P( _n_ ) : ( _a_ + _b_ )<sup>_n_</sup> =<sup>_n_</sup> C0 _a_<sup>_n_</sup> +<sup>_n_</sup> C1 _a_<sup>_n_– 1</sup> _b_ +<sup>_n_</sup> C2 _a_<sup>_n_– 2</sup> _b_<sup>2</sup> + ...+<sup>_n_</sup> C _n_ –1 _a_ . _b_<sup>_n_– 1</sup> +<sup>_n_</sup> C _nb_<sup>_n_</sup> For _n_ = 1, we have 



Thus, P (1) is true. 

Suppose P ( _k_ ) is true for some positive integer _k_ , i.e. 



We shall prove that P( _k_ + 1) is also true, i.e., 

( _a_ + _b_ )<sup>_k_+ 1</sup> =<sup>_k_+ 1</sup> C0 _a_<sup>_k_+ 1</sup> +<sup>_k_+ 1</sup> C1 _a_<sup>_k_</sup> _b_ +<sup>_k_+ 1</sup> C2 _a_<sup>_k_– 1</sup> _b_<sup>2</sup> + ...+<sup>_k_+ 1</sup> C _k_ +1 _b_<sup>_k_+ 1</sup> Now, ( _a_ + _b_ )<sup>_k_+ 1</sup> = ( _a_ + _b_ ) ( _a_ + _b_ )<sup>_k_</sup> 







Thus, it has been proved that P ( _k_ + 1) is true whenever P( _k_ ) is true. Therefore, by principle of mathematical induction, P( _n_ ) is true for every positive integer _n_ . 

We illustrate this theorem by expanding ( _x_ + 2)<sup>6</sup> : 





Reprint 2026-27 

##### 130       MATHEMATICS 

#### **Observations** 



> _n_ C0 _anb_ 0 + _n_ C1 _an_ –1 _b_ 1 + ...+ _n_ Cr _an–rbr_ + ...+ _n_ C _nan–nbn_ , where _b_ 0 = 1 = _an–n_ . Hence the theorem can also be stated as 



**2.** The coefficients<sup>_n_</sup> C _r_ occuring in the binomial theorem are known as binomial coefficients. 

**3.** There are ( _n_ +1) terms in the expansion of ( _a_ + _b_ )<sup>_n_</sup> , i.e., one more than the index. 

**4.** In the successive terms of the expansion the index of _a_ goes on decreasing by unity. It is _n_ in the first term, ( _n_ –1) in the second term, and so on ending with zero in the last term. At the same time the index of _b_ increases by unity, starting with zero in the first term, 1 in the second and so on ending with _n_ in the last term. 

**5.** In the expansion of ( _a_ + _b_ )<sup>_n_</sup> , the sum of the indices of _a_ and _b_ is _n_ + 0 = _n_ in the first term, ( _n_ – 1) + 1 = _n_ in the second term and so on 0 + _n_ = _n_ in the last term. Thus, it can be seen that the sum of the indices of _a_ and _b_ is _n_ in every term of the expansion. 

- **7.2.2** **_Some special cases_** In the expansion of ( _a_ + _b_ )<sup>_n_</sup> , 

- (i) Taking _a_ = _x_ and _b_ = – _y_ , we obtain 





(ii) Taking _a_ = 1, _b_ = _x_ , we obtain 



Reprint 2026-27 

BINOMIAL THEOREM       131 

In particular, for _x_ = 1, we have 





In particular, for _x_ = 1, we get 



4 ⎛ 2 3 ⎞ **Example 1** Expand ⎜ _x_ + ⎟ ⎝ _x_ ⎠<sup>,</sup><sup>_x_≠ 0</sup> 

**Solution** By using binomial theorem, we have 



**Example 2** Compute (98)<sup>5</sup> . 

**Solution** We express 98 as the sum or difference of two numbers whose powers are easier to calculate, and then use Binomial Theorem. 

Write 98 = 100 – 2 

Therefore, (98)<sup>5</sup> = (100 – 2)<sup>5</sup> 







**Example 3** Which is larger (1.01)<sup>1000000</sup> or 10,000? 

**Solution** Splitting 1.01 and using binomial theorem to write the first few terms we have 

Reprint 2026-27 

132       MATHEMATICS 











Hence (1.01)<sup>1000000</sup> > 10000 

**Example 4** Using binomial theorem, prove that 6<sup>_n_</sup> –5 _n_ always leaves remainder 1 when divided by 25. 

**Solution** For two numbers _a_ and _b_ if we can find numbers _q_ and _r_ such that _a_ = _bq_ + _r_ , then we say that _b_ divides _a_ with _q_ as quotient and _r_ as remainder. Thus, in order to show that  6<sup>_n_</sup> – 5 _n_ leaves remainder 1 when divided by 25, we prove that 6<sup>_n_</sup> – 5 _n_ = 25 _k_ + 1, where _k_ is some natural number. 

We have 



For _a_ = 5, we get 



This shows that when divided by 25, 6<sup>_n_</sup> – 5 _n_ leaves remainder 1. 

### **<mark>EXERCISE 7.1</mark>** 

Expand each of the expressions in Exercises 1 to 5. 



Reprint 2026-27 

BINOMIAL THEOREM       133 



Using binomial theorem, evaluate each of the following: 

**6.** (96)<sup>3</sup> **7.** (102)<sup>5</sup> **8.** (101)<sup>4</sup> 

**9.** (99)<sup>5</sup> 

**10.** Using Binomial Theorem, indicate which number is larger (1.1)<sup>10000</sup> or 1000. 



**12.** Find ( _x_ + 1)<sup>6</sup> + ( _x_ – 1)<sup>6</sup> . Hence or otherwise evaluate ( 2<sup>+ 1)6 + (</sup> 2<sup>– 1)6.</sup> 

**13.** Show that 9<sup>_n_+1</sup> – 8 _n_ – 9 is divisible by 64, whenever _n_ is a positive integer. 



### **_Miscellaneous Exercise on Chapter 7_** 

**1.** If _a_ and _b_ are distinct integers, prove that _a_ – _b_ is a factor of _a_<sup>_n_</sup> – _b_<sup>_n_</sup> , whenever _n_ is a positive integer. 

   - [ **Hint** write _a_<sup>_n_</sup> = ( _a_ – _b_ + _b_ )<sup>_n_</sup> and expand] 



**4.** Find an approximation of (0.99)<sup>5</sup> using the first three terms of its expansion. 



**6.** Find the expansion of (3 _x_<sup>2</sup> – 2 _ax_ + 3 _a_<sup>2</sup> )<sup>3</sup> using binomial theorem. 

### **_Summary_** 

- ®<sup>The expansion of a binomial for any positive integral</sup><sup>_n_is given by Binomial</sup> Theorem, which is ( _a_ + _b_ )<sup>_n_</sup> =<sup>_n_</sup> C0 _a_<sup>_n_</sup> +<sup>_n_</sup> C1 _a_<sup>_n_– 1</sup> _b_ +<sup>_n_</sup> C2 _a_<sup>_n_– 2</sup> _b_<sup>2</sup> + ...+<sup>_n_</sup> C _a_ . _b_<sup>_n_– 1</sup> +<sup>_n_</sup> C _b_<sup>_n_</sup> _. n_ – 1 _n_ 

- ®<sup>The coefficients of the expansions are arranged in an array. This array is</sup> called _Pascal’s triangle_ . 

Reprint 2026-27 

134       MATHEMATICS 

### **_Historical Note_** 

The ancient Indian mathematicians knew about the coefficients in the expansions of ( _x_ + _y_ )<sup>_n_</sup> , 0 ≤ _n_ ≤ 7. The arrangement of these coefficients was in the form of a diagram called _Meru-Prastara_ , provided by Pingla in his book _Chhanda shastra_ (200B.C.). This triangular arrangement is also found in the work of Chinese mathematician Chu-shi-kie in 1303. The term binomial coefficients was first introduced by the German mathematician, Michael Stipel (1486-1567) in approximately 1544. Bombelli (1572) also gave the coefficients in the expansion of ( _a_ + _b_ )<sup>_n_</sup> , for _n_ = 1,2 ...,7 and Oughtred (1631) gave them for _n_ = 1, 2,..., 10. The arithmetic triangle, popularly known as _Pascal’s triangle_ and similar to the _MeruPrastara_ of Pingla was constructed by the French mathematician Blaise Pascal (1623-1662) in 1665. 

The present form of the binomial theorem  for integral values of _n_ appeared in _Trate du triange arithmetic_ , written by Pascal and published posthumously in 1665. 



<!-- Start of picture text -->
— —<br>v<br><!-- End of picture text -->

Reprint 2026-27 

